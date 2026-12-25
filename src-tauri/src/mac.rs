// What macOS can tell us. Three things need no permission: idle time, the mouse, and which
// app is in front. The address of the open tab does: macOS asks the person once per browser
// ("minecraft_pets wants to control Safari"), and only after they press Allow in our window.

use super::{Blind, Front};
use objc2::{msg_send, rc::Retained, runtime::AnyObject, sel};
use objc2_app_kit::NSWorkspace;
use objc2_foundation::{NSArray, NSDictionary, NSNumber, NSString};
use std::{
    ffi::{c_char, c_void, CStr},
    ptr::null,
    sync::{
        atomic::{AtomicBool, Ordering},
        Mutex,
    },
    time::{Duration, Instant},
};

#[repr(C)]
#[derive(Clone, Copy)]
struct Point { x: f64, y: f64 }
#[repr(C)]
#[derive(Clone, Copy)]
struct Rect { x: f64, y: f64, w: f64, h: f64 }

#[link(name = "CoreGraphics", kind = "framework")]
extern "C" {
    fn CGEventSourceSecondsSinceLastEventType(state: i32, kind: u32) -> f64;
    fn CGEventCreate(source: *const c_void) -> *const c_void;
    fn CGEventGetLocation(event: *const c_void) -> Point;
    fn CGWindowListCopyWindowInfo(option: u32, window: u32) -> *mut NSArray<NSDictionary<NSString, AnyObject>>;
    fn CGGetDisplaysWithRect(r: Rect, max: u32, ids: *mut u32, n: *mut u32) -> i32;
    fn CGDisplayBounds(id: u32) -> Rect;
}
#[link(name = "CoreFoundation", kind = "framework")]
extern "C" {
    fn CFRelease(x: *const c_void);
}

pub fn idle() -> u64 {
    // 0 = everything in this login session, !0 = any kind of input
    unsafe { CGEventSourceSecondsSinceLastEventType(0, !0) }.max(0.0) as u64
}
/// macOS counts in points, our windows in pixels; `scale` is the difference.
pub fn mouse(scale: f64) -> Option<(f64, f64)> {
    unsafe {
        let e = CGEventCreate(null());
        if e.is_null() {
            return None;
        }
        let p = CGEventGetLocation(e);
        CFRelease(e);
        Some((p.x * scale, p.y * scale))
    }
}

/// percent, and is the charger in? None on a Mac without a battery
pub fn power() -> Option<(u8, bool)> {
    let o = std::process::Command::new("/usr/bin/pmset").args(["-g", "batt"]).output().ok()?;
    charge(&String::from_utf8_lossy(&o.stdout))
}
/// "Now drawing from 'AC Power'\n -InternalBattery-0 (id=123)\t85%; charging; ..."
fn charge(s: &str) -> Option<(u8, bool)> {
    let (before, _) = s.lines().find(|l| l.contains("InternalBattery"))?.split_once('%')?;
    let n = before.rsplit(|c: char| !c.is_ascii_digit()).next()?.parse().ok()?;
    Some((n, s.contains("'AC Power'")))
}

pub fn front(read_tabs: bool) -> Option<Front> {
    let app = NSWorkspace::sharedWorkspace().frontmostApplication()?;
    let pid = app.processIdentifier();
    if pid == std::process::id() as i32 {
        return None;
    }
    let name = app.localizedName().map(|s| s.to_string()).unwrap_or_default();
    let id = app.bundleIdentifier().map(|s| s.to_string()).unwrap_or_default();
    let (url, tab) = match (read_tabs, tab_code(&id)) {
        (true, Some(codes)) => address(&id, &name, codes).unzip(),
        _ => (None, None),
    };
    let titles = may_see(false);
    if read_tabs && TITLES_ONLY.contains(&id.as_str()) {
        let mut known = BLIND.lock().unwrap_or_else(|e| e.into_inner());
        if !titles {
            *known = Some((id, Blind { browser: name.clone(), denied: false, titles: true }));
        } else if known.as_ref().is_some_and(|(b, _)| *b == id) {
            *known = None;
        }
    }
    // the title is the second best way to know, if the person has allowed that
    let title = tab.unwrap_or_else(|| if read_tabs && titles { title(pid) } else { String::new() });
    // looking through every window costs more than the rest together, so only every third second
    static FULL: Mutex<(i32, u8, bool)> = Mutex::new((0, 0, false));
    let mut f = FULL.lock().unwrap_or_else(|e| e.into_inner());
    *f = if f.0 == pid && f.1 < 5 { (pid, f.1 + 1, f.2) } else { (pid, 0, full_screen(pid)) };
    // the names sites.rs knows from Windows
    let exe = match name.as_str() {
        "Google Chrome" => "chrome".into(),
        "Microsoft Edge" => "msedge".into(),
        "Brave Browser" => "brave".into(),
        "Opera GX" => "opera_gx".into(),
        "Zen Browser" => "zen".into(),
        _ => name,
    };
    Some(Front { exe, title, url, full: f.2 })
}

/// A full-screen window reaches the bottom and both sides of its display, and the menu bar is
/// gone. (With a notch it does not reach the top, so the top says nothing.)
fn full_screen(pid: i32) -> bool {
    let list = unsafe { CGWindowListCopyWindowInfo(1, 0) }; // 1 = only what is on the screen
    let Some(list) = (unsafe { Retained::from_raw(list) }) else { return false };
    let number = |w: &NSDictionary<NSString, AnyObject>, k: &str| -> Option<f64> {
        w.objectForKey(&NSString::from_str(k))?.downcast_ref::<NSNumber>().map(NSNumber::doubleValue)
    };
    let place = |w: &NSDictionary<NSString, AnyObject>| -> Option<Rect> {
        let b = w.objectForKey(&NSString::from_str("kCGWindowBounds"))?;
        let b: &NSDictionary<AnyObject, AnyObject> = b.downcast_ref::<NSDictionary>()?;
        let at = |k: &str| b.objectForKey(&NSString::from_str(k))?.downcast_ref::<NSNumber>().map(NSNumber::doubleValue);
        Some(Rect { x: at("X")?, y: at("Y")?, w: at("Width")?, h: at("Height")? })
    };
    let (mut bars, mut biggest): (Vec<Rect>, Option<Rect>) = (vec![], None);
    for w in list.iter() {
        let (Some(layer), Some(r)) = (number(&w, "kCGWindowLayer"), place(&w)) else { continue };
        if layer == 24.0 {
            bars.push(r);
        } else if layer == 0.0 && number(&w, "kCGWindowOwnerPID") == Some(f64::from(pid)) && biggest.is_none_or(|b| r.w * r.h > b.w * b.h) {
            biggest = Some(r);
        }
    }
    let Some(r) = biggest else { return false };
    let (mut d, mut n) = (0u32, 0u32);
    let middle = Rect { x: r.x + r.w / 2.0, y: r.y + r.h / 2.0, w: 1.0, h: 1.0 };
    if unsafe { CGGetDisplaysWithRect(middle, 1, &mut d, &mut n) } != 0 || n == 0 {
        return false;
    }
    covers(r, unsafe { CGDisplayBounds(d) }, &bars)
}
fn covers(r: Rect, d: Rect, bars: &[Rect]) -> bool {
    let wide = r.x <= d.x && r.x + r.w >= d.x + d.w && r.y + r.h >= d.y + d.h && r.y <= d.y + 50.0;
    // while a full-screen window is up, its menu bar is slid out above the top edge or not there
    let bar = bars.iter().any(|b| b.x >= d.x && b.x < d.x + d.w && b.y >= d.y && b.y < d.y + d.h);
    wide && !bar
}

// ---------- window titles, for browsers that have no address to give ----------

const TITLES_ONLY: [&str; 3] = ["org.mozilla.firefox", "org.mozilla.firefoxdeveloperedition", "app.zen-browser.zen"];

type Ref = *const c_void;
const UTF8: u32 = 0x0800_0100;
#[link(name = "CoreFoundation", kind = "framework")]
extern "C" {
    static kCFBooleanTrue: Ref;
    static kCFTypeDictionaryKeyCallBacks: c_void;
    static kCFTypeDictionaryValueCallBacks: c_void;
    fn CFGetTypeID(r: Ref) -> usize;
    fn CFStringGetTypeID() -> usize;
    fn CFStringCreateWithCString(a: Ref, s: *const c_char, enc: u32) -> Ref;
    fn CFStringGetCString(s: Ref, buf: *mut c_char, len: isize, enc: u32) -> u8;
    fn CFDictionaryCreate(a: Ref, k: *const Ref, v: *const Ref, n: isize, kc: *const c_void, vc: *const c_void) -> Ref;
}
#[link(name = "ApplicationServices", kind = "framework")]
extern "C" {
    static kAXTrustedCheckOptionPrompt: Ref;
    fn AXIsProcessTrustedWithOptions(o: Ref) -> u8;
    fn AXUIElementCreateApplication(pid: i32) -> Ref;
    fn AXUIElementSetMessagingTimeout(e: Ref, secs: f32) -> i32;
    fn AXUIElementCopyAttributeValue(e: Ref, name: Ref, out: *mut Ref) -> i32;
}

/// Something we own and must give back.
struct Own(Ref);
impl Drop for Own {
    fn drop(&mut self) {
        unsafe { CFRelease(self.0) }
    }
}
fn own(r: Ref) -> Option<Own> {
    (!r.is_null()).then_some(Own(r))
}
/// Reading window titles needs the Accessibility permission. "ask" shows Apple's own question.
fn may_see(ask: bool) -> bool {
    unsafe {
        if !ask {
            return AXIsProcessTrustedWithOptions(null()) != 0;
        }
        let (k, v) = ([kAXTrustedCheckOptionPrompt], [kCFBooleanTrue]);
        let o = own(CFDictionaryCreate(null(), k.as_ptr(), v.as_ptr(), 1, &raw const kCFTypeDictionaryKeyCallBacks, &raw const kCFTypeDictionaryValueCallBacks));
        o.is_some_and(|o| AXIsProcessTrustedWithOptions(o.0) != 0)
    }
}
fn title(pid: i32) -> String {
    let get = |e: &Own, name: &CStr| unsafe {
        let key = own(CFStringCreateWithCString(null(), name.as_ptr(), UTF8))?;
        let mut out: Ref = null();
        if AXUIElementCopyAttributeValue(e.0, key.0, &mut out) == 0 { own(out) } else { None }
    };
    let find = || unsafe {
        let app = own(AXUIElementCreateApplication(pid))?;
        // a busy app must not hold up the heartbeat
        AXUIElementSetMessagingTimeout(app.0, 0.4);
        let t = get(&get(&app, c"AXFocusedWindow")?, c"AXTitle")?;
        let mut buf = [0 as c_char; 2048];
        (CFGetTypeID(t.0) == CFStringGetTypeID() && CFStringGetCString(t.0, buf.as_mut_ptr(), buf.len() as isize, UTF8) != 0).then(|| CStr::from_ptr(buf.as_ptr()).to_string_lossy().into_owned())
    };
    find().unwrap_or_default()
}

// ---------- asking a browser for the address of the open tab ----------

type Code = u32;
const fn code(s: &[u8; 4]) -> Code {
    u32::from_be_bytes(*s)
}
/// The names each browser family uses for "current tab" and "its address".
fn tab_code(id: &str) -> Option<(Code, Code)> {
    match id {
        "com.apple.Safari" | "com.apple.SafariTechnologyPreview" => Some((code(b"cTab"), code(b"pURL"))),
        _ if ["com.google.Chrome", "com.microsoft.edgemac", "com.brave.Browser", "com.vivaldi.Vivaldi", "com.operasoftware.Opera", "company.thebrowser.", "org.chromium.Chromium", "com.citrolabs.ego"]
            .iter()
            .any(|b| id.starts_with(b)) =>
        {
            Some((code(b"acTa"), code(b"URL ")))
        }
        _ => None,
    }
}

// Apple packs this one to 2 bytes, also on 64-bit.
#[repr(C, packed(2))]
struct Desc { kind: Code, data: *mut c_void }
impl Desc {
    fn none() -> Self { Desc { kind: code(b"null"), data: std::ptr::null_mut() } }
}
impl Drop for Desc {
    fn drop(&mut self) {
        unsafe { AEDisposeDesc(self) };
    }
}
#[link(name = "CoreServices", kind = "framework")]
extern "C" {
    fn AECreateDesc(kind: Code, data: *const c_void, size: isize, out: *mut Desc) -> i16;
    fn AEDisposeDesc(d: *mut Desc) -> i16;
    fn AECreateList(factoring: *const c_void, size: isize, record: u8, out: *mut Desc) -> i16;
    fn AEPutParamDesc(rec: *mut Desc, key: Code, d: *const Desc) -> i16;
    fn AEPutParamPtr(rec: *mut Desc, key: Code, kind: Code, data: *const c_void, size: isize) -> i16;
    fn AECoerceDesc(d: *const Desc, to: Code, out: *mut Desc) -> i16;
    fn AECreateAppleEvent(class: Code, id: Code, target: *const Desc, ret: i16, trans: i32, out: *mut Desc) -> i16;
    fn AEGetParamPtr(d: *const Desc, key: Code, want: Code, got: *mut Code, data: *mut c_void, max: isize, size: *mut isize) -> i16;
    fn AESendMessage(event: *const Desc, reply: *mut Desc, mode: i32, ticks: isize) -> i32;
    fn AEDeterminePermissionToAutomateTarget(target: *const Desc, class: Code, id: Code, ask: u8) -> i32;
}

fn target(id: &str) -> Option<Desc> {
    let mut d = Desc::none();
    (unsafe { AECreateDesc(code(b"bund"), id.as_ptr().cast(), id.len() as isize, &mut d) } == 0).then_some(d)
}
/// "the `which` of `from`", in the browser's own words
fn part(want: Code, from: &Desc, form: Code, pick_kind: Code, pick: u32) -> Option<Desc> {
    unsafe {
        let (mut rec, mut out) = (Desc::none(), Desc::none());
        let ok = AECreateList(null(), 0, 1, &mut rec) == 0
            && AEPutParamPtr(&mut rec, code(b"want"), code(b"type"), (&raw const want).cast(), 4) == 0
            && AEPutParamPtr(&mut rec, code(b"form"), code(b"enum"), (&raw const form).cast(), 4) == 0
            && AEPutParamPtr(&mut rec, code(b"seld"), pick_kind, (&raw const pick).cast(), 4) == 0
            && AEPutParamDesc(&mut rec, code(b"from"), from) == 0
            && AECoerceDesc(&rec, code(b"obj "), &mut out) == 0;
        ok.then_some(out)
    }
}
/// One fact about the front window's open tab (its address, its title), or the reason we could not
/// get it. With 0 for the tab it is a fact about the window itself.
fn read(id: &str, (tab, url): (Code, Code)) -> Result<Option<String>, i32> {
    let ask = || {
        let window = part(code(b"cwin"), &Desc::none(), code(b"indx"), code(b"long"), 1)?;
        let tab = if tab == 0 { window } else { part(code(b"prop"), &window, code(b"prop"), code(b"type"), tab)? };
        part(code(b"prop"), &tab, code(b"prop"), code(b"type"), url)
    };
    let (Some(what), Some(to)) = (ask(), target(id)) else { return Ok(None) };
    unsafe {
        let (mut event, mut reply) = (Desc::none(), Desc::none());
        // -1, 0 = any return id, no transaction
        if AECreateAppleEvent(code(b"core"), code(b"getd"), &to, -1, 0, &mut event) != 0 || AEPutParamDesc(&mut event, code(b"----"), &what) != 0 {
            return Ok(None);
        }
        // wait for an answer (3), never interrupt anybody (0x10), never pop up a question
        // (0x20000), and give up after half a second (30 ticks)
        let e = AESendMessage(&event, &mut reply, 0x3 | 0x10 | 0x20000, 30);
        if e != 0 {
            return Err(e);
        }
        let (mut kind, mut size, mut buf) = (0, 0isize, [0u8; 2048]);
        // no answer inside the reply simply means: no window, or an empty tab
        if AEGetParamPtr(&reply, code(b"----"), code(b"utf8"), &mut kind, buf.as_mut_ptr().cast(), buf.len() as isize, &mut size) != 0 {
            return Ok(None);
        }
        let n = (size.max(0) as usize).min(buf.len());
        Ok(Some(String::from_utf8_lossy(&buf[..n]).into_owned()))
    }
}

const NOT_ALLOWED: i32 = -1743;
const NOT_ASKED_YET: i32 = -1744;
static BLIND: Mutex<Option<(String, Blind)>> = Mutex::new(None);
static ASKING: AtomicBool = AtomicBool::new(false);
/// a browser that is busy or stuck is left alone for a while
static REST: Mutex<Option<Instant>> = Mutex::new(None);

/// The title of the open tab. A private window of a Chrome-type browser gives only the word
/// "incognito", and apps.rs says nothing about those. (Safari does not tell which are private.)
fn tab_title(id: &str, tab: Code) -> String {
    if tab == code(b"acTa") && matches!(read(id, (0, code(b"mode"))), Ok(Some(m)) if m != "normal") {
        return "incognito".into();
    }
    read(id, (tab, code(b"pnam"))).ok().flatten().unwrap_or_default()
}
struct Tab { id: String, url: String, title: String, age: u8 }

/// Address and title of the open tab.
fn address(id: &str, name: &str, codes: (Code, Code)) -> Option<(String, String)> {
    let mut rest = REST.lock().unwrap_or_else(|e| e.into_inner());
    // while the browser is too busy to answer, the page is most likely still the same one
    static LAST: Mutex<Option<Tab>> = Mutex::new(None);
    let mut last = LAST.lock().unwrap_or_else(|e| e.into_inner());
    let same = |l: &Option<Tab>| l.as_ref().filter(|t| t.id == id).map(|t| (t.url.clone(), t.title.clone()));
    if rest.is_some_and(|t| t > Instant::now()) || ASKING.load(Ordering::Relaxed) {
        return same(&last);
    }
    let got = read(id, codes);
    match &got {
        Ok(Some(url)) => match last.as_mut().filter(|t| t.id == id && t.url == *url && t.age < 4) {
            // the title of a page that stays the same is only asked for every other second
            Some(t) => t.age += 1,
            None => *last = Some(Tab { id: id.into(), url: url.clone(), title: tab_title(id, codes.0), age: 0 }),
        },
        Ok(None) => *last = None,
        Err(NOT_ALLOWED | NOT_ASKED_YET) => *last = None,
        Err(_) => {}
    }
    let blind = match got {
        // no need to ask for more if we may read the title already
        Err(e @ (NOT_ALLOWED | NOT_ASKED_YET)) if !may_see(false) => Some((id.to_string(), Blind { browser: name.into(), denied: e == NOT_ALLOWED, titles: false })),
        _ => None,
    };
    let mut known = BLIND.lock().unwrap_or_else(|e| e.into_inner());
    // another browser's trouble is not solved because this one is fine
    if blind.is_some() || known.as_ref().is_some_and(|(b, _)| b == id) {
        *known = blind;
    }
    if got.is_err() {
        *rest = Some(Instant::now() + Duration::from_secs(5));
    }
    same(&last)
}
/// The last browser we could not look into. It stays until we can, so our own window can show it.
pub fn blind() -> Option<Blind> {
    BLIND.lock().unwrap_or_else(|e| e.into_inner()).as_ref().map(|(_, b)| b.clone())
}
/// Lets macOS ask its question. If the answer was no before, only System Settings can change it.
pub fn ask_to_see() {
    let Some((id, b)) = BLIND.lock().unwrap_or_else(|e| e.into_inner()).clone() else { return };
    if b.titles {
        may_see(true);
        return;
    }
    if b.denied {
        let _ = std::process::Command::new("open").arg("x-apple.systempreferences:com.apple.preference.security?Privacy_Automation").spawn();
        return;
    }
    if ASKING.swap(true, Ordering::Relaxed) {
        return;
    }
    // this call waits until the person has answered
    std::thread::spawn(move || {
        let e = target(&id).map_or(0, |t| unsafe { AEDeterminePermissionToAutomateTarget(&t, code(b"core"), code(b"getd"), 1) });
        let mut blind = BLIND.lock().unwrap_or_else(|e| e.into_inner());
        *blind = (e == NOT_ALLOWED).then(|| (id, Blind { denied: true, ..b }));
        *REST.lock().unwrap_or_else(|e| e.into_inner()) = None;
        ASKING.store(false, Ordering::Relaxed);
    });
}

// ---------- the strip, as a good Mac citizen ----------

/// On every desktop, never in the window switcher, and a click on a pet does not take the
/// keyboard away from what you were typing in. Call this on the main thread.
pub fn settle(window: *mut c_void) {
    let Some(w) = (unsafe { window.cast::<AnyObject>().as_ref() }) else { return };
    // every desktop (1), stays put in Mission Control (16), not in the window cycle (64)
    let _: () = unsafe { msg_send![w, setCollectionBehavior: 1usize | 16 | 64] };
    let quiet = sel!(_setPreventsActivation:);
    if unsafe { msg_send![w, respondsToSelector: quiet] } {
        let _: () = unsafe { msg_send![w, _setPreventsActivation: true] };
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    const D: Rect = Rect { x: 0.0, y: 0.0, w: 1512.0, h: 982.0 };
    const BAR: Rect = Rect { x: 0.0, y: 0.0, w: 1512.0, h: 33.0 };
    #[test]
    fn it_reads_the_battery() {
        let s = |from: &str, rest: &str| format!("Now drawing from '{from}'\n -InternalBattery-0 (id=21889123)\t{rest}\n");
        assert_eq!(charge(&s("AC Power", "85%; charging; 1:02 remaining present: true")), Some((85, true)));
        assert_eq!(charge(&s("Battery Power", "9%; discharging; 0:20 remaining present: true")), Some((9, false)));
        assert_eq!(charge("Now drawing from 'AC Power'\n"), None, "a Mac mini");
    }
    #[test]
    fn full_screen_is_not_the_same_as_big() {
        let zoomed = Rect { x: 0.0, y: 33.0, w: 1512.0, h: 879.0 };
        let dock_hidden = Rect { x: 0.0, y: 33.0, w: 1512.0, h: 949.0 };
        assert!(!covers(zoomed, D, &[BAR]));
        assert!(!covers(dock_hidden, D, &[BAR]), "the menu bar is still there");
        assert!(covers(dock_hidden, D, &[]), "full screen below a notch");
        assert!(covers(D, D, &[Rect { y: -33.0, ..BAR }]), "full screen without a notch");
        assert!(!covers(zoomed, D, &[]));
    }
    #[test]
    fn only_browsers_we_know_are_asked() {
        assert!(tab_code("com.apple.Safari").is_some());
        assert!(tab_code("com.google.Chrome.canary").is_some());
        assert!(tab_code("com.apple.finder").is_none());
    }
    #[test]
    fn the_basics_work_without_permission() {
        assert!(mouse(2.0).is_some());
        assert!(idle() < 10_000_000);
        // an app that is not there answers with an error, not a crash
        assert!(read("app.not.there", (code(b"cTab"), code(b"pURL"))).is_err());
    }
}
