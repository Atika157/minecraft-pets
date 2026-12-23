// The only file that asks Windows anything: idle time, the window in front, the mouse.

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

#[cfg(not(windows))]
mod os {
    pub fn idle() -> u64 { 0 }
    pub fn mouse() -> Option<(i32, i32)> { None }
    pub fn front() -> Option<super::Front> { None }
}

pub use os::{front, idle, mouse};
