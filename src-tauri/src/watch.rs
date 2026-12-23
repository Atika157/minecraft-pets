// The only file that asks Windows or macOS anything: idle time, the window in front, the mouse.

pub struct Front {
    pub exe: String,
    pub title: String,
    pub full: bool,
}

#[cfg(windows)]
mod os {
    use super::Front;
    use windows::core::PWSTR;
    use windows::Win32::Foundation::{CloseHandle, POINT, RECT};
    use windows::Win32::Graphics::Gdi::{GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTONEAREST};
    use windows::Win32::System::SystemInformation::GetTickCount;
    use windows::Win32::System::Threading::{OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION};
    use windows::Win32::UI::Input::KeyboardAndMouse::{GetLastInputInfo, LASTINPUTINFO};
    use windows::Win32::UI::WindowsAndMessaging::*;

    /// Windows lets every app read window titles.
    pub fn may_see(_ask: bool) -> bool { true }
    pub fn idle() -> u64 {
        let mut i = LASTINPUTINFO { cbSize: size_of::<LASTINPUTINFO>() as u32, dwTime: 0 };
        // wrapping: the tick counter starts again every 49 days
        unsafe { if GetLastInputInfo(&mut i).as_bool() { u64::from(GetTickCount().wrapping_sub(i.dwTime)) / 1000 } else { 0 } }
    }
    pub fn mouse() -> Option<(i32, i32)> {
        let mut p = POINT::default();
        unsafe { GetCursorPos(&mut p).ok()? };
        Some((p.x, p.y))
    }
    pub fn front() -> Option<Front> {
        unsafe {
            let w = GetForegroundWindow();
            if w.is_invalid() {
                return None;
            }
            let mut pid = 0;
            GetWindowThreadProcessId(w, Some(&mut pid));
            if pid == std::process::id() {
                return None;
            }
            let mut buf = [0u16; 512];
            let n = GetWindowTextW(w, &mut buf).max(0) as usize;
            let title = String::from_utf16_lossy(&buf[..n]);
            let mut exe = String::new();
            if let Ok(h) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) {
                let mut len = buf.len() as u32;
                if QueryFullProcessImageNameW(h, PROCESS_NAME_WIN32, PWSTR(buf.as_mut_ptr()), &mut len).is_ok() {
                    let path = String::from_utf16_lossy(&buf[..len as usize]);
                    exe = path.rsplit('\\').next().unwrap_or("").to_string();
                }
                let _ = CloseHandle(h);
            }
            let n = GetClassNameW(w, &mut buf).max(0) as usize;
            let class = String::from_utf16_lossy(&buf[..n]);
            // the desktop itself covers the whole screen too
            let desktop = ["Progman", "WorkerW", "Shell_TrayWnd", "XamlExplorerHostIslandWindow"].contains(&class.as_str());
            let mut r = RECT::default();
            let mut m = MONITORINFO { cbSize: size_of::<MONITORINFO>() as u32, ..Default::default() };
            let covers = GetWindowRect(w, &mut r).is_ok() && GetMonitorInfoW(MonitorFromWindow(w, MONITOR_DEFAULTTONEAREST), &mut m).as_bool() && {
                let s = m.rcMonitor;
                r.left <= s.left && r.top <= s.top && r.right >= s.right && r.bottom >= s.bottom
            };
            // a maximised window keeps its title bar; a real full-screen one drops it
            let bar = GetWindowLongW(w, GWL_STYLE) as u32 & WS_CAPTION.0 == WS_CAPTION.0;
            Some(Front { exe, title, full: covers && !bar && !desktop })
        }
    }
}

#[cfg(target_os = "macos")]
mod os {
    use super::Front;
    use objc2_app_kit::NSWorkspace;
    use std::ffi::{c_char, c_void, CStr};

    type Ref = *const c_void;
    #[repr(C)]
    #[derive(Clone, Copy)]
    struct Point { x: f64, y: f64 }
    const UTF8: u32 = 0x0800_0100;

    #[link(name = "CoreFoundation", kind = "framework")]
    extern "C" {
        static kCFBooleanTrue: Ref;
        static kCFTypeDictionaryKeyCallBacks: c_void;
        static kCFTypeDictionaryValueCallBacks: c_void;
        fn CFRelease(r: Ref);
        fn CFGetTypeID(r: Ref) -> usize;
        fn CFStringGetTypeID() -> usize;
        fn CFBooleanGetTypeID() -> usize;
        fn CFBooleanGetValue(r: Ref) -> u8;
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
        fn CGEventSourceSecondsSinceLastEventType(state: i32, kind: u32) -> f64;
        fn CGEventCreate(source: Ref) -> Ref;
        fn CGEventGetLocation(e: Ref) -> Point;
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
    fn ask(e: &Own, name: &CStr) -> Option<Own> {
        unsafe {
            let key = own(CFStringCreateWithCString(std::ptr::null(), name.as_ptr(), UTF8))?;
            let mut out: Ref = std::ptr::null();
            if AXUIElementCopyAttributeValue(e.0, key.0, &mut out) == 0 { own(out) } else { None }
        }
    }
    fn text(v: &Own) -> Option<String> {
        unsafe {
            let mut buf = [0 as c_char; 2048];
            (CFGetTypeID(v.0) == CFStringGetTypeID() && CFStringGetCString(v.0, buf.as_mut_ptr(), buf.len() as isize, UTF8) != 0).then(|| CStr::from_ptr(buf.as_ptr()).to_string_lossy().into_owned())
        }
    }

    /// Reading window titles needs the Accessibility permission. "ask" shows Apple's own question.
    pub fn may_see(ask: bool) -> bool {
        unsafe {
            if !ask {
                return AXIsProcessTrustedWithOptions(std::ptr::null()) != 0;
            }
            let (k, v) = ([kAXTrustedCheckOptionPrompt], [kCFBooleanTrue]);
            let o = own(CFDictionaryCreate(std::ptr::null(), k.as_ptr(), v.as_ptr(), 1, &raw const kCFTypeDictionaryKeyCallBacks, &raw const kCFTypeDictionaryValueCallBacks));
            o.is_some_and(|o| AXIsProcessTrustedWithOptions(o.0) != 0)
        }
    }
    pub fn idle() -> u64 {
        // 0: everything in this login; !0: any kind of input
        unsafe { CGEventSourceSecondsSinceLastEventType(0, !0).max(0.0) as u64 }
    }
    /// In points from the top left of the main screen, not in pixels.
    pub fn mouse() -> Option<(i32, i32)> {
        unsafe {
            let e = own(CGEventCreate(std::ptr::null()))?;
            let p = CGEventGetLocation(e.0);
            Some((p.x as i32, p.y as i32))
        }
    }
    #[allow(unused_unsafe)]
    pub fn front() -> Option<Front> {
        let (pid, name) = objc2::rc::autoreleasepool(|_| unsafe {
            let a = NSWorkspace::sharedWorkspace().frontmostApplication()?;
            Some((a.processIdentifier(), a.localizedName().map(|n| n.to_string()).unwrap_or_default()))
        })?;
        if pid <= 0 || pid as u32 == std::process::id() {
            return None;
        }
        // the names sites.rs knows from Windows
        let exe = match name.as_str() {
            "Google Chrome" => "chrome".into(),
            "Microsoft Edge" => "msedge".into(),
            "Brave Browser" => "brave".into(),
            "Opera GX" => "opera_gx".into(),
            "Zen Browser" => "zen".into(),
            _ => name,
        };
        let mut f = Front { exe, title: String::new(), full: false };
        if may_see(false) {
            if let Some(app) = own(unsafe { AXUIElementCreateApplication(pid) }) {
                // a busy app must not hold up the heartbeat
                unsafe { AXUIElementSetMessagingTimeout(app.0, 0.4) };
                if let Some(w) = ask(&app, c"AXFocusedWindow") {
                    f.title = ask(&w, c"AXTitle").and_then(|t| text(&t)).unwrap_or_default();
                    f.full = ask(&w, c"AXFullScreen").is_some_and(|v| unsafe { CFGetTypeID(v.0) == CFBooleanGetTypeID() && CFBooleanGetValue(v.0) != 0 });
                }
            }
        }
        Some(f)
    }
}

#[cfg(not(any(windows, target_os = "macos")))]
mod os {
    pub fn may_see(_ask: bool) -> bool { true }
    pub fn idle() -> u64 { 0 }
    pub fn mouse() -> Option<(i32, i32)> { None }
    pub fn front() -> Option<super::Front> { None }
}

pub use os::{front, idle, may_see, mouse};
