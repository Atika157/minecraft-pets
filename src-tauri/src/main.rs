// minecraft_pets: blocky little friends who live on your taskbar and look after you.
//
//   brain.rs   every rule: moods, timers, sparks, saving
//   sites.rs   is this window title a scroll site?
//   apps.rs    what sort of thing did you open, and is it worth a comment?
//   watch.rs   what the computer can tell us: idle time, front window, mouse
//   mac.rs     the same for macOS, and asking a browser which site is open
//   main.rs    two windows, the menu, and the one-second heartbeat
//
// "strip" is see-through and covers the screen above the taskbar or Dock. Clicks fall straight
// through it except while the mouse is on a pet. "room" is the one normal window.
// Everything is saved in minecraft_pets.json on this computer. The only thing
// that goes online is the look for a new version on GitHub (updates, below).

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod apps;
mod brain;
mod sites;
mod watch;

use brain::{Brain, Clock, Seen, Settings, Snapshot, PETS};
use std::{
    sync::{atomic::{AtomicBool, Ordering}, Mutex, MutexGuard},
    thread,
    time::Duration,
};
use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu},
    tray::TrayIconBuilder,
    AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, Theme, WebviewUrl, WebviewWindowBuilder, Wry,
};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};
use tauri_plugin_updater::UpdaterExt;

const WATER_KEYS: &str = "Ctrl+Alt+D";

struct Shared {
    brain: Mutex<Brain>,
    /// where the pets are, in window pixels: left, top, width, height
    hits: Mutex<Vec<[f64; 4]>>,
    held: AtomicBool,
    /// asleep pets do not watch the mouse
    asleep: AtomicBool,
    /// a newer version that is waiting, if we know of one
    newer: Mutex<Option<String>>,
}
fn shared(app: &AppHandle) -> &Shared {
    app.state::<Shared>().inner()
}
fn brain(app: &AppHandle) -> MutexGuard<'_, Brain> {
    shared(app).brain.lock().unwrap_or_else(|e| e.into_inner())
}

#[derive(serde::Serialize, Clone)]
struct Cheer {
    kind: &'static str,
    before: u32,
    state: Snapshot,
}

fn tell(app: &AppHandle) {
    let s = brain(app).snapshot(&Clock::real());
    let _ = app.emit("state", s);
}
/// Does something with the brain, then celebrates whatever it returns.
fn act(app: &AppHandle, f: impl FnOnce(&mut Brain, &Clock) -> &'static str) {
    let c = Clock::real();
    let cheer = {
        let mut b = brain(app);
        let before = b.saved.sparks;
        let kind = f(&mut b, &c);
        b.save();
        Cheer { kind, before, state: b.snapshot(&c) }
    };
    let _ = app.emit("cheer", cheer);
    tell(app);
    fresh_menu(app);
}

// ---------- what the two windows can ask for ----------

#[tauri::command]
fn get_state(app: AppHandle) -> Snapshot {
    brain(&app).snapshot(&Clock::real())
}
#[tauri::command]
fn deed(app: AppHandle, kind: String) {
    match kind.as_str() {
        "water" => act(&app, |b, c| b.drink(c)),
        "eye" => act(&app, |b, c| b.eye_break(c)),
        "stretch" => act(&app, |b, c| b.stretch(c)),
        "focus" => act(&app, |b, c| if b.focus(c) { "focus-on" } else { "focus-off" }),
        "undo" => act(&app, |b, c| b.undo(c)),
        _ => {}
    }
}
/// macOS only: lets the system ask whether we may see which site a browser has open.
#[tauri::command]
fn ask_to_see() {
    watch::ask_to_see();
}
#[tauri::command]
fn settings(app: AppHandle, new: Settings) {
    let start = {
        let mut b = brain(&app);
        let old = b.saved.settings.autostart;
        b.change(&Clock::real(), new);
        b.save();
        let now = b.saved.settings.autostart;
        (old != now).then_some(now)
    };
    // the title bar follows the theme too
    if let Some(w) = app.get_webview_window("room") {
        let _ = w.set_theme(theme(&app));
    }
    if let Some(on) = start {
        let m = app.autolaunch();
        let _ = if on { m.enable() } else { m.disable() };
    }
    fresh_menu(&app);
    tell(&app);
}
/// A pet was put down here, and stays there unless they may walk around.
#[tauri::command]
fn spot(app: AppHandle, id: String, x: f32) {
    brain(&app).put(&id, x);
}
/// Quiet for so many minutes; 1440 is until tomorrow, 0 turns reminders back on.
#[tauri::command]
fn hush(app: AppHandle, minutes: i64) {
    {
        let mut b = brain(&app);
        b.hush(&Clock::real(), minutes.clamp(0, 1440));
        b.save();
    }
    tell(&app);
    fresh_menu(&app);
}
/// "play" and "look" are only acted out on the strip.
#[tauri::command]
fn play(app: AppHandle, what: String) {
    let _ = app.emit_to("strip", "play", what);
}
#[tauri::command]
fn hits(app: AppHandle, r: Vec<[f64; 4]>, held: bool) {
    *shared(&app).hits.lock().unwrap_or_else(|e| e.into_inner()) = r;
    shared(&app).held.store(held, Ordering::Relaxed);
}
#[tauri::command]
fn open_menu(app: AppHandle) {
    let a = app.clone();
    let _ = app.run_on_main_thread(move || {
        if let (Some(w), Ok(m)) = (a.get_webview_window("strip"), menu(&a)) {
            let _ = w.popup_menu(&m);
        }
    });
}
#[tauri::command]
async fn open_room(app: AppHandle, tab: Option<String>) {
    show_room(&app, tab);
}
/// None means "whatever the computer uses".
fn theme(app: &AppHandle) -> Option<Theme> {
    match brain(app).saved.settings.theme.as_str() {
        "dark" => Some(Theme::Dark),
        "auto" => None,
        _ => Some(Theme::Light),
    }
}
fn show_room(app: &AppHandle, tab: Option<String>) {
    if let Some(w) = app.get_webview_window("room") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
        if let Some(t) = tab {
            let _ = app.emit_to("room", "tab", t);
        }
        return;
    }
    let url = format!("room.html#{}", tab.unwrap_or_else(|| "today".into()));
    let room = WebviewWindowBuilder::new(app, "room", WebviewUrl::App(url.into()))
        .title("minecraft_pets")
        .inner_size(1040.0, 760.0)
        .min_inner_size(720.0, 540.0)
        .center()
        .theme(theme(app));
    // on a Mac the sidebar runs up behind the window buttons, and there is a Dock icon
    // for as long as the window is open
    #[cfg(target_os = "macos")]
    let room = {
        let _ = app.set_activation_policy(tauri::ActivationPolicy::Regular);
        room.title_bar_style(tauri::TitleBarStyle::Overlay).hidden_title(true)
    };
    let _made = room.build();
    #[cfg(target_os = "macos")]
    if let Ok(w) = _made {
        let _ = w.set_focus();
        let a = app.clone();
        w.on_window_event(move |e| {
            if matches!(e, tauri::WindowEvent::Destroyed) {
                let _ = a.set_activation_policy(tauri::ActivationPolicy::Accessory);
            }
        });
    }
}

// ---------- updates: from GitHub, and only if they carry our signature ----------

#[derive(serde::Serialize, Clone)]
struct News {
    now: String,
    ready: Option<String>,
}
#[tauri::command]
fn update_info(app: AppHandle) -> News {
    let ready = shared(&app).newer.lock().unwrap_or_else(|e| e.into_inner()).clone();
    News { now: app.package_info().version.to_string(), ready }
}
/// "no-build" is not a broken connection: that release simply has nothing for this computer.
fn why(e: tauri_plugin_updater::Error) -> String {
    use tauri_plugin_updater::Error::{TargetNotFound, TargetsNotFound};
    if matches!(e, TargetNotFound(_) | TargetsNotFound(_)) { "no-build".into() } else { e.to_string() }
}
#[tauri::command]
async fn check_update(app: AppHandle) -> Result<News, String> {
    let found = app.updater().map_err(|e| e.to_string())?.check().await.map_err(why)?;
    *shared(&app).newer.lock().unwrap_or_else(|e| e.into_inner()) = found.map(|u| u.version);
    let news = update_info(app.clone());
    let _ = app.emit("update", news.clone());
    fresh_menu(&app);
    Ok(news)
}
/// Downloads and starts the installer, which closes this app and opens the new one.
#[tauri::command]
async fn install_update(app: AppHandle) -> Result<(), String> {
    let a = app.clone();
    let updater = app.updater_builder().on_before_exit(move || brain(&a).save()).build().map_err(|e| e.to_string())?;
    let Some(update) = updater.check().await.map_err(|e| e.to_string())? else { return Err("nothing newer".into()) };
    let (mut got, mut told) = (0u64, 0u64);
    update
        .download_and_install(
            |n, all| {
                got += n as u64;
                let part = all.map_or(0, |all| got * 100 / all.max(1)).min(100);
                if part != told {
                    told = part;
                    let _ = app.emit("progress", part);
                }
            },
            || {},
        )
        .await
        .map_err(|e| e.to_string())?;
    // the Windows installer has closed us by now; everywhere else we open the new one ourselves
    brain(&app).save();
    app.restart()
}
/// Looks soon after starting and then once a day, unless that is switched off.
fn look_for_updates(app: AppHandle) {
    thread::sleep(Duration::from_secs(20));
    let mut hours = 0u32;
    loop {
        if brain(&app).saved.settings.updates {
            if hours == 0 && tauri::async_runtime::block_on(check_update(app.clone())).is_ok() {
                hours = 24;
            }
            hours = hours.saturating_sub(1);
        }
        thread::sleep(Duration::from_secs(3600));
    }
}

// ---------- the menu, on the tray icon and on a right-click ----------

fn menu(app: &AppHandle) -> tauri::Result<Menu<Wry>> {
    let s = brain(app).snapshot(&Clock::real());
    let item = |id: &str, text: &str, on: bool| MenuItem::with_id(app, id, text, on, None::<&str>);
    let out = |p: &str| s.settings.pets.iter().any(|x| x == p);
    let line = || PredefinedMenuItem::separator(app);
    // a time, not "12 min left": the tray menu is not redrawn every minute
    let end = || (chrono::Local::now() + chrono::Duration::seconds(s.focus_left)).format("%H:%M").to_string();
    let focus = if s.focus_left > 0 { format!("Stop focus (until {})", end()) } else { format!("Start a {} minute focus", s.settings.focus_min) };
    let play = Submenu::with_items(app, "Play", true, &[
        &item("play:ball", "Throw Toffee a ball", out("toffee"))?,
        &item("play:nap", "Toffee's nap time", out("toffee"))?,
        &item("play:feed", "Feed Ladoo", out("panda"))?,
        &item("play:fox", "Call Foxi", out("foxi"))?,
        &item("play:basket", "Picnic with Malai", out("malai"))?,
        &item("play:fly", "Send Rani flying", out("rani"))?,
        &item("play:scrollu", "Invite Scrollu over", true)?,
    ])?;
    let hush = Submenu::with_items(app, if s.quiet { "Quiet (on)" } else { "Quiet for" }, true, &[
        &item("hush:30", "30 minutes", true)?,
        &item("hush:60", "1 hour", true)?,
        &item("hush:1440", "Until tomorrow", true)?,
        &item("hush:0", "Turn reminders back on", s.quiet)?,
    ])?;
    let away = s.put_away;
    let m = Menu::with_items(app, &[
        &MenuItem::with_id(app, "water", "I drank water", true, Some(WATER_KEYS))?,
        &item("look", "Rest my eyes (20 seconds)", !away)?,
        &item("stretch", "I stretched", true)?,
        &item("focus", &focus, true)?,
        &line()?,
        &play,
        &hush,
        &line()?,
        &item("room", "Open minecraft_pets", true)?,
        &CheckMenuItem::with_id(app, "walk", "Walk around", true, s.settings.walk, None::<&str>)?,
        &CheckMenuItem::with_id(app, "follow", "Follow my mouse", true, s.settings.follow, None::<&str>)?,
        &item("away", if away { "Bring the pets back" } else { "Hide the pets" }, true)?,
        &item("quit", "Quit", true)?,
    ])?;
    if let Some(kind) = s.undo {
        let what = if kind == "water" { "Undo the last glass" } else { "Undo the last stretch" };
        m.insert(&item("undo", what, true)?, 4)?;
    }
    let newer = shared(app).newer.lock().unwrap_or_else(|e| e.into_inner()).clone();
    if let Some(v) = newer {
        m.prepend_items(&[&item("update", &format!("Update to version {v}"), true)?, &line()?])?;
    }
    Ok(m)
}
fn fresh_menu(app: &AppHandle) {
    if let (Some(t), Ok(m)) = (app.tray_by_id("minecraft_pets"), menu(app)) {
        let _ = t.set_menu(Some(m));
    }
}
fn on_menu(app: &AppHandle, id: &str) {
    match id {
        "water" | "stretch" | "focus" | "undo" => deed(app.clone(), id.into()),
        "look" => play(app.clone(), "look".into()),
        "room" => show_room(app, None),
        "update" => show_room(app, Some("settings".into())),
        "walk" | "follow" => {
            let mut new = brain(app).saved.settings.clone();
            let on = if id == "walk" { &mut new.walk } else { &mut new.follow };
            *on = !*on;
            settings(app.clone(), new);
        }
        "away" => {
            {
                let mut b = brain(app);
                b.put_away = !b.put_away;
            }
            show_strip(app);
            tell(app);
        }
        "quit" => {
            brain(app).save();
            app.exit(0);
        }
        _ => {
            if let Some(what) = id.strip_prefix("play:") {
                play(app.clone(), what.into());
            } else if let Some(n) = id.strip_prefix("hush:") {
                hush(app.clone(), n.parse().unwrap_or(0));
            }
        }
    }
    fresh_menu(app);
}

// ---------- the strip ----------

fn show_strip(app: &AppHandle) {
    let Some(w) = app.get_webview_window("strip") else { return };
    let hide = {
        let b = brain(app);
        b.put_away || b.hidden
    };
    if w.is_visible().unwrap_or(false) == hide {
        let _ = if hide { w.hide() } else { w.show() };
        let _ = app.emit_to("strip", "seen", !hide);
    }
}
/// Keeps the strip exactly on the free part of the main screen, above the taskbar.
fn place_strip(app: &AppHandle) {
    let Some(w) = app.get_webview_window("strip") else { return };
    let Ok(Some(m)) = w.primary_monitor() else { return };
    let a = m.work_area();
    let (p, s) = (PhysicalPosition::new(a.position.x, a.position.y), PhysicalSize::new(a.size.width, a.size.height));
    if w.outer_position().ok() != Some(p) || w.inner_size().ok() != Some(s) {
        let _ = w.set_position(p);
        let _ = w.set_size(s);
    }
}
/// Clicks fall through the strip, except while the mouse is on a pet or holding one.
fn follow_mouse(app: AppHandle) {
    let (mut solid, mut last, mut n) = (None, (0.0, 0.0), 0u32);
    let mut place = None; // where the strip is; looked up once a second, not every time
    let mut near = true; // far from every pet there is no hurry
    let (mut before, mut lying) = ((0.0, 0.0), 0u32); // and none while the mouse lies still
    loop {
        thread::sleep(Duration::from_millis(if lying > 40 { 80 } else if near { 16 } else { 50 }));
        n = n.wrapping_add(1);
        if place.is_none() || n % if near { 60 } else { 20 } == 0 {
            let Some(w) = app.get_webview_window("strip") else { return };
            if !w.is_visible().unwrap_or(false) {
                thread::sleep(Duration::from_millis(400));
                continue;
            }
            place = match (w.outer_position(), w.scale_factor()) {
                (Ok(p), Ok(k)) => Some((w, p, k)),
                _ => None,
            };
        }
        let (Some(m), Some((w, p, k))) = (place.as_ref().and_then(|(_, _, k)| watch::mouse(*k)), &place) else { continue };
        lying = if m == before { lying.saturating_add(1) } else { 0 };
        before = m;
        let (x, y) = ((m.0 - f64::from(p.x)) / *k, (m.1 - f64::from(p.y)) / *k);
        let s = shared(&app);
        let held = s.held.load(Ordering::Relaxed);
        let within = |m: f64| s.hits.lock().unwrap_or_else(|e| e.into_inner()).iter().any(|r| x >= r[0] - m && y >= r[1] - m && x <= r[0] + r[2] + m && y <= r[1] + r[3] + m);
        let on = held || within(0.0);
        near = on || within(160.0);
        if solid != Some(on) && w.set_ignore_cursor_events(!on).is_ok() {
            solid = Some(on);
        }
        // only for pets that follow the mouse. They turn their heads slowly: small moves and quick repeats would change nothing
        if n % if near { 5 } else { 2 } == 0 && (x - last.0).abs().max((y - last.1).abs()) >= 8.0 && !s.asleep.load(Ordering::Relaxed) && brain(&app).saved.settings.follow {
            last = (x, y);
            let _ = app.emit_to("strip", "mouse", (x, y));
        }
    }
}
fn heartbeat(app: AppHandle) {
    let (mut told, mut n) = (String::new(), 0u32);
    let (mut watcher, mut battery) = (apps::Watcher::default(), apps::Battery::default());
    loop {
        // the browser is looked at twice a second, so the pets react at once; the rest of the
        // work is done once a second, or right away when a scroll site opens or closes
        let (mut seen, mut front) = (Seen::default(), None);
        for _ in 0..2 {
            thread::sleep(Duration::from_millis(500));
            let (sites, watching, comments, was) = {
                let b = brain(&app);
                (b.saved.settings.sites.clone(), b.saved.settings.scroll_on, b.saved.settings.comments, b.site.is_some())
            };
            front = watch::front(watching || comments);
            seen = Seen {
                idle: watch::idle(),
                full: front.as_ref().is_some_and(|f| f.full),
                site: front.as_ref().and_then(|f| match &f.url {
                    Some(u) => sites::find_url(u, &sites),
                    None => sites::find(&f.exe, &f.title, &sites),
                }),
            };
            if watching && seen.site.is_some() != was {
                break;
            }
        }
        n = n.wrapping_add(1);
        let c = Clock::real();
        // the pets hear what kind of thing it is, never the title
        let thing = front.and_then(|f| apps::kind(&f.exe, &f.title, seen.site.is_some()));
        let (comments, chatty) = {
            let s = &brain(&app).saved.settings;
            (s.comments, s.chatty)
        };
        let mut remark = watcher.step(c.now, thing, seen.idle < brain::AWAY && !seen.full, chatty);
        if comments && n % if cfg!(windows) { 5 } else { 20 } == 0 {
            remark = battery.step(watch::power()).or(remark);
        }
        if let Some(r) = remark.filter(|_| comments) {
            let _ = app.emit_to("strip", "remark", r);
        }
        let (cheer, key) = {
            let mut b = brain(&app);
            let before = b.saved.sparks;
            let kind = b.tick(&c, &seen);
            if (b.dirty && n % 10 == 0) || n % 60 == 0 {
                b.save();
            }
            let s = b.snapshot(&c);
            let key = format!("{} {} {} {:?} {} {} {} {:?} {:?}", s.reason, s.hidden, s.quiet, s.site, s.eaten, s.today.date, s.focus_left > 0, s.undo, s.blind);
            (kind.map(|kind| Cheer { kind, before, state: s }), key)
        };
        if let Some(x) = cheer {
            let _ = app.emit("cheer", x);
        }
        // the room shows minutes, so it hears from us now and then too
        if key != told || n % 20 == 0 {
            if key != told {
                fresh_menu(&app);
            }
            told = key;
            tell(&app);
        }
        shared(&app).asleep.store(matches!(brain(&app).reason, "away" | "bed"), Ordering::Relaxed);
        show_strip(&app);
        if n % 5 == 0 {
            place_strip(&app);
        }
    }
}

/// Version 0.1.0 was called Mitti and saved in its own folder. Its sparks and garden come along.
fn bring_old_save(new: &std::path::Path) {
    let Some(dir) = new.parent() else { return };
    let old = dir.with_file_name("app.mitti.pets").join("mitti.json");
    if !new.exists() && old.exists() {
        let _ = std::fs::create_dir_all(dir);
        let _ = std::fs::copy(old, new);
    }
}

fn main() {
    tauri::Builder::default()
        // opening minecraft_pets twice just opens the room of the one already running
        .plugin(tauri_plugin_single_instance::init(|app, _, _| show_room(app, None)))
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _, e| {
                    if e.state == ShortcutState::Pressed {
                        deed(app.clone(), "water".into());
                    }
                })
                .build(),
        )
        .invoke_handler(tauri::generate_handler![get_state, ask_to_see, deed, settings, spot, hush, play, hits, open_menu, open_room, update_info, check_update, install_update])
        .on_menu_event(|app, e| on_menu(app, e.id().as_ref()))
        .setup(|app| {
            let h = app.handle().clone();
            let path = app.path().app_data_dir()?.join("minecraft_pets.json");
            bring_old_save(&path);
            let first = !path.exists();
            let mut b = Brain::load(path, &Clock::real());
            b.save();
            app.manage(Shared { brain: Mutex::new(b), hits: Mutex::default(), held: AtomicBool::new(false), asleep: AtomicBool::new(false), newer: Mutex::default() });
            debug_assert_eq!(PETS.len(), 5);
            // if another app already owns the keys, minecraft_pets simply goes without them
            let _ = app.global_shortcut().register(WATER_KEYS);
            let mut tray = TrayIconBuilder::with_id("minecraft_pets").tooltip("minecraft_pets").menu(&menu(&h)?).show_menu_on_left_click(true);
            if cfg!(target_os = "macos") {
                // black on clear: the Mac colours it to suit the menu bar
                tray = tray.icon_templated(tauri::include_image!("icons/menubar.png"));
            } else if let Some(i) = app.default_window_icon() {
                tray = tray.icon(i.clone());
            }
            tray.build(app)?;
            place_strip(&h);
            if let Some(w) = app.get_webview_window("strip") {
                let _ = w.set_ignore_cursor_events(true);
                #[cfg(target_os = "macos")]
                watch::settle(w.ns_window()?);
            }
            show_strip(&h);
            if first {
                show_room(&h, None);
            }
            let m = h.clone();
            thread::spawn(move || follow_mouse(m));
            let u = h.clone();
            thread::spawn(move || look_for_updates(u));
            thread::spawn(move || heartbeat(h));
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("minecraft_pets could not start")
        .run(|_app, e| match e {
            // closing the room must not close the pets
            tauri::RunEvent::ExitRequested { api, code: None, .. } => api.prevent_exit(),
            // however we stop (Quit, Cmd+Q, logging out), nothing is lost
            tauri::RunEvent::Exit => brain(_app).save(),
            #[cfg(target_os = "macos")]
            tauri::RunEvent::Reopen { .. } => show_room(_app, None),
            _ => {}
        });
}
