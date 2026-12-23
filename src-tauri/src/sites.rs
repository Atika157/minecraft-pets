// Is the window in front a scroll site? Windows gives the title of the open tab, not its
// address, so this looks at where the site's name sits in the title, not at any word in it.
// Titles are checked and forgotten. Nothing is written down.

const BROWSERS: [&str; 11] = ["safari", "chrome", "msedge", "firefox", "brave", "opera", "opera_gx", "vivaldi", "arc", "zen", "chromium"];
const BROWSER_NAMES: [&str; 10] = ["google chrome", "microsoft edge", "mozilla firefox", "firefox", "brave", "opera", "vivaldi", "arc", "zen browser", "chromium"];
/// What a site may add after its own name, as in "Instagram photos and videos".
const TAILS: [&str; 6] = ["photos and videos", "photo", "video", "videos", "reel", "reels"];

/// "https://www.Instagram.com/reels" -> "instagram"
pub fn tidy(s: &str) -> String {
    let s = s.trim().to_lowercase();
    let s = s.trim_start_matches("https://").trim_start_matches("http://").trim_start_matches("www.");
    if s.starts_with("youtube.com/shorts") || s == "shorts" {
        return "youtube shorts".into();
    }
    let s = s.split('/').next().unwrap_or("");
    let s = if s.contains(' ') { s } else { s.split('.').next().unwrap_or("") };
    s.trim().chars().take(40).collect()
}

fn split(title: &str) -> Vec<String> {
    let t: String = title.to_lowercase().chars().filter(|c| !matches!(c, '\u{200b}' | '\u{200e}' | '\u{200f}')).collect();
    let mut t = t.replace(['–', '—'], "-").replace([' ', '\u{a0}'], " ");
    for sep in [" | ", " • ", " · ", " / ", " : "] {
        t = t.replace(sep, " - ");
    }
    t.split(" - ").map(|p| p.trim().to_string()).filter(|p| !p.is_empty()).collect()
}

/// "(3) Instagram" -> "instagram", "Instagram and 4 more pages" -> "instagram"
pub fn plain(p: &str) -> &str {
    let mut p = p;
    if let Some(rest) = p.strip_prefix('(').and_then(|r| r.split_once(") ")) {
        if rest.0.trim_end_matches('+').chars().all(|c| c.is_ascii_digit()) {
            p = rest.1;
        }
    }
    if p.ends_with(" more pages") || p.ends_with(" more page") {
        if let Some(i) = p.rfind(" and ") {
            p = &p[..i];
        }
    }
    p.trim()
}

pub fn is_browser(exe: &str) -> bool {
    BROWSERS.contains(&exe)
}
/// The title of a tab in pieces, without the browser's own name and the profile's.
pub fn parts(exe: &str, title: &str) -> Vec<String> {
    let mut p = split(title);
    if p.len() > 1 && p.last().is_some_and(|l| BROWSER_NAMES.contains(&l.as_str())) {
        let edge = p.pop().unwrap() == "microsoft edge";
        // Edge puts the profile name before its own: "Instagram - Personal - Microsoft Edge"
        if edge && p.len() > 1 && p.last().is_some_and(|l| l == "personal" || l == "work" || l.starts_with("profile ") || l == "inprivate") {
            p.pop();
        }
    } else if p.len() > 2 && ["chrome", "msedge", "brave"].contains(&exe) && BROWSER_NAMES.contains(&p[p.len() - 2].as_str()) {
        // on a Mac the profile comes last: "Instagram - Google Chrome - Atika"
        p.truncate(p.len() - 2);
    }
    p
}

pub fn find(exe: &str, title: &str, sites: &[String]) -> Option<String> {
    let exe = exe.to_lowercase();
    let exe = exe.trim_end_matches(".exe");
    if !BROWSERS.contains(&exe) {
        // apps from the Store all run inside "ApplicationFrameHost"
        let p = split(title);
        let name = if exe == "applicationframehost" { p.first().map(String::as_str).unwrap_or("") } else { exe };
        return sites.iter().find(|s| !s.is_empty() && name == s.as_str()).cloned();
    }
    let p = parts(exe, title);
    let first = plain(p.first()?);
    let last = plain(p.last()?);
    let whole = title.to_lowercase();
    sites
        .iter()
        .find(|s| match s.as_str() {
            "" => false,
            "youtube shorts" => last == "youtube" && (whole.contains("#shorts") || whole.contains("#short ") || first == "shorts"),
            "reddit" if last.starts_with("r/") => true,
            s => first == s || last == s || last.strip_prefix(s).is_some_and(|r| r.starts_with(' ') && TAILS.contains(&r.trim())),
        })
        .cloned()
}

#[cfg(test)]
mod tests {
    use super::*;
    fn f(title: &str) -> Option<String> {
        find("chrome.exe", title, &crate::brain::default_sites())
    }
    #[test]
    fn real_titles_are_caught() {
        for (t, want) in [
            ("Instagram - Google Chrome", "instagram"),
            ("(12) Instagram - Google Chrome", "instagram"),
            ("Reels • Instagram - Google Chrome", "instagram"),
            ("Toffee (@toffee) • Instagram photos and videos - Google Chrome", "instagram"),
            ("TikTok - Make Your Day - Google Chrome", "tiktok"),
            ("Dancing cat | TikTok - Google Chrome", "tiktok"),
            ("(4) Facebook - Google Chrome", "facebook"),
            ("Home / X - Google Chrome", "x"),
            ("Reddit - The heart of the internet - Google Chrome", "reddit"),
            ("My cat did this : r/aww - Google Chrome", "reddit"),
            ("Funny panda #shorts - YouTube - Google Chrome", "youtube shorts"),
            ("Instagram and 3 more pages - Personal - Microsoft\u{200b} Edge", "instagram"),
            ("Instagram — Mozilla Firefox", "instagram"),
        ] {
            assert_eq!(f(t).as_deref(), Some(want), "{t}");
        }
    }
    #[test]
    fn work_is_left_alone() {
        for t in [
            "Instagram marketing tips - HubSpot - Google Chrome",
            "How to grow on Instagram - Google Search - Google Chrome",
            "Instagram marketing tips - Google Chrome",
            "Learn Rust in one video - YouTube - Google Chrome",
            "X-ray results - City Hospital - Google Chrome",
            "Untitled document - Google Docs - Google Chrome",
            "New Tab - Google Chrome",
            "",
        ] {
            assert_eq!(f(t), None, "{t}");
        }
    }
    #[test]
    fn apps_count_too_but_not_files_about_them() {
        let s = crate::brain::default_sites();
        assert!(find("ApplicationFrameHost.exe", "Instagram", &s).is_some());
        assert!(find("TikTok.exe", "TikTok", &s).is_some());
        assert_eq!(find("Code.exe", "instagram - minecraft_pets - Visual Studio Code", &s), None);
        assert_eq!(find("explorer.exe", "Instagram", &s), None);
    }
    #[test]
    fn mac_titles_work_too() {
        let s = crate::brain::default_sites();
        assert!(find("Safari", "Instagram", &s).is_some());
        assert!(find("chrome", "(2) Instagram - Google Chrome - Toffee", &s).is_some());
        assert!(find("chrome", "Instagram - Google Chrome", &s).is_some());
        assert_eq!(find("Safari", "Instagram marketing tips", &s), None);
        assert_eq!(find("chrome", "Untitled document - Google Docs - Google Chrome - Toffee", &s), None);
    }
    #[test]
    fn typed_addresses_become_names() {
        for (a, b) in [("https://www.Pinterest.com/ideas", "pinterest"), ("youtube.com/shorts", "youtube shorts"), (" X ", "x"), ("threads.net", "threads"), ("", "")] {
            assert_eq!(tidy(a), b);
        }
    }
}
