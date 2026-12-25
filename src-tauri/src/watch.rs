// The only file that asks the computer anything: idle time, the window in front, the mouse.
//
//   Windows   gives the title of the open tab, so sites.rs reads titles.
//   macOS     lets us ask the browser itself for the address of the open tab, once the
//             person allows it. No address is ever written down or sent anywhere.

#[derive(Default)]
pub struct Front {
    pub exe: String,
    pub title: String,
    /// the address of the open tab, where the system can tell us (macOS)
    pub url: Option<String>,
    pub full: bool,
}

/// A browser is in front, but we may not look at it. `denied` means the person said no before.
#[derive(serde::Serialize, Clone, PartialEq, Debug)]
pub struct Blind {
    pub browser: String,
    pub denied: bool,
    /// this browser only shows its window title, which needs the Accessibility permission
    pub titles: bool,
}

#[cfg(windows)]
mod os {
    use super::{Blind, Front};
    use windows::core::PWSTR;
    use windows::Win32::Foundation::{CloseHandle, POINT, RECT};
    use windows::Win32::Graphics::Gdi::{GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTONEAREST};
    use windows::Win32::System::Power::{GetSystemPowerStatus, SYSTEM_POWER_STATUS};
    use windows::Win32::System::SystemInformation::GetTickCount;
    use windows::Win32::System::Threading::{OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION};
    use windows::Win32::UI::Input::KeyboardAndMouse::{GetLastInputInfo, LASTINPUTINFO};
    use windows::Win32::UI::WindowsAndMessaging::*;

    pub fn idle() -> u64 {
        let mut i = LASTINPUTINFO { cbSize: size_of::<LASTINPUTINFO>() as u32, dwTime: 0 };
        // wrapping: the tick counter starts again every 49 days
        unsafe { if GetLastInputInfo(&mut i).as_bool() { u64::from(GetTickCount().wrapping_sub(i.dwTime)) / 1000 } else { 0 } }
    }
    pub fn mouse(_scale: f64) -> Option<(f64, f64)> {
        let mut p = POINT::default();
        unsafe { GetCursorPos(&mut p).ok()? };
        Some((f64::from(p.x), f64::from(p.y)))
    }
    /// percent, and is the charger in? None on a computer without a battery
    pub fn power() -> Option<(u8, bool)> {
        let mut s = SYSTEM_POWER_STATUS::default();
        unsafe { GetSystemPowerStatus(&mut s).ok()? };
        // 128: no battery, 255: Windows does not know
        (s.BatteryFlag & 128 == 0 && s.BatteryLifePercent <= 100 && s.ACLineStatus <= 1).then_some((s.BatteryLifePercent, s.ACLineStatus == 1))
    }
    pub fn blind() -> Option<Blind> { None }
    pub fn ask_to_see() {}
    pub fn front(_read_tabs: bool) -> Option<Front> {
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
            Some(Front { exe, title, url: None, full: covers && !bar && !desktop })
        }
    }
}

#[cfg(target_os = "macos")]
#[path = "mac.rs"]
mod os;

#[cfg(not(any(windows, target_os = "macos")))]
mod os {
    use super::{Blind, Front};
    pub fn idle() -> u64 { 0 }
    pub fn mouse(_scale: f64) -> Option<(f64, f64)> { None }
    pub fn power() -> Option<(u8, bool)> { None }
    pub fn blind() -> Option<Blind> { None }
    pub fn ask_to_see() {}
    pub fn front(_read_tabs: bool) -> Option<Front> { None }
}

#[cfg(target_os = "macos")]
pub use os::settle;
pub use os::{ask_to_see, blind, front, idle, mouse, power};
