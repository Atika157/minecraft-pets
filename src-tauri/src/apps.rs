// What sort of thing did you just open? The pets only ever hear a kind ("study") and the
// app's name ("Word"), never the title of the window. Nothing here is written down.
//
// `kind` is one look at the window in front. `Watcher` decides when it is worth a comment:
//   open   something new is in front, for a moment at least, and not the same app over and over
//   keep   you have been studying or working for 10, 25, 50, 80... minutes

use crate::sites::{is_browser, parts, plain};

const SETTLE: i64 = 2; // seconds in front before it counts as opened
const BETWEEN: i64 = 8; // seconds between two comments
const SAME: i64 = 4 * 60; // the same app again is only news after this long
const BREAK: i64 = 3 * 60; // a pause this short does not end a study session

/// program, as Windows or macOS calls it -> the name people use, and its kind
const APPS: &[(&str, &str, &str)] = &[
    ("winword", "Word", "write"), ("microsoft word", "Word", "write"), ("pages", "Pages", "write"),
    ("excel", "Excel", "work"), ("microsoft excel", "Excel", "work"), ("numbers", "Numbers", "work"),
    ("powerpnt", "PowerPoint", "work"), ("microsoft powerpoint", "PowerPoint", "work"), ("keynote", "Keynote", "work"),
    ("notion", "Notion", "work"), ("obsidian", "Obsidian", "study"), ("anki", "Anki", "study"),
    ("onenote", "OneNote", "study"), ("microsoft onenote", "OneNote", "study"), ("acrobat", "Acrobat", "study"),
    ("acrord32", "Acrobat", "study"), ("adobe acrobat reader", "Acrobat", "study"), ("sumatrapdf", "SumatraPDF", "study"),
    ("notepad", "Notepad", "write"), ("notepad++", "Notepad++", "code"), ("notes", "Notes", "write"), ("textedit", "TextEdit", "write"),
    ("code", "VS Code", "code"), ("cursor", "Cursor", "code"), ("devenv", "Visual Studio", "code"), ("xcode", "Xcode", "code"),
    ("idea64", "IntelliJ", "code"), ("pycharm64", "PyCharm", "code"), ("pycharm", "PyCharm", "code"), ("studio64", "Android Studio", "code"),
    ("windowsterminal", "the terminal", "code"), ("terminal", "the terminal", "code"), ("iterm2", "the terminal", "code"),
    ("powershell", "the terminal", "code"), ("cmd", "the terminal", "code"),
    ("claude", "Claude", "ask"), ("chatgpt", "ChatGPT", "ask"),
    ("figma", "Figma", "design"), ("canva", "Canva", "design"), ("photoshop", "Photoshop", "design"), ("illustrator", "Illustrator", "design"),
    ("mspaint", "Paint", "design"), ("blender", "Blender", "design"),
    ("outlook", "Outlook", "mail"), ("olk", "Outlook", "mail"), ("microsoft outlook", "Outlook", "mail"), ("mail", "Mail", "mail"), ("thunderbird", "Thunderbird", "mail"),
    ("slack", "Slack", "chat"), ("discord", "Discord", "chat"), ("telegram", "Telegram", "chat"), ("messages", "Messages", "chat"),
    ("whatsapp", "WhatsApp", "chat"), ("whatsapp.root", "WhatsApp", "chat"),
    ("zoom", "Zoom", "meet"), ("zoom.us", "Zoom", "meet"), ("ms-teams", "Teams", "meet"), ("teams", "Teams", "meet"), ("microsoft teams", "Teams", "meet"), ("facetime", "FaceTime", "meet"),
    ("spotify", "Spotify", "music"), ("music", "Music", "music"), ("vlc", "VLC", "video"), ("tv", "TV", "video"),
    ("steam", "Steam", "game"), ("steamwebhelper", "Steam", "game"), ("epicgameslauncher", "Epic Games", "game"), ("robloxplayerbeta", "Roblox", "game"),
    ("minecraft", "Minecraft", "mine"), ("minecraftlauncher", "Minecraft", "mine"), ("minecraft.windows", "Minecraft", "mine"),
    ("explorer", "your files", "files"), ("finder", "Finder", "files"), ("photos", "Photos", "photos"),
    ("calculatorapp", "Calculator", "work"), ("calculator", "Calculator", "work"),
];
/// The name of a site, as it stands at the start or the end of a tab's title.
const SITES: &[(&str, &str, &str)] = &[
    ("google docs", "Google Docs", "write"), ("google sheets", "Google Sheets", "work"), ("google slides", "Google Slides", "work"),
    ("google drive", "Google Drive", "files"), ("google calendar", "your calendar", "work"), ("notion", "Notion", "work"), ("trello", "Trello", "work"),
    ("asana", "Asana", "work"), ("jira", "Jira", "work"), ("hubspot", "HubSpot", "work"), ("linear", "Linear", "work"), ("linkedin", "LinkedIn", "work"),
    ("coursera", "Coursera", "study"), ("udemy", "Udemy", "study"), ("edx", "edX", "study"), ("khan academy", "Khan Academy", "study"),
    ("quizlet", "Quizlet", "study"), ("duolingo", "Duolingo", "study"), ("google classroom", "Google Classroom", "study"), ("classroom", "Google Classroom", "study"),
    ("moodle", "Moodle", "study"), ("google scholar", "Google Scholar", "study"), ("wikipedia", "Wikipedia", "study"), ("brilliant", "Brilliant", "study"),
    ("github", "GitHub", "code"), ("stack overflow", "Stack Overflow", "code"), ("codepen", "CodePen", "code"), ("leetcode", "LeetCode", "code"),
    ("claude", "Claude", "ask"), ("chatgpt", "ChatGPT", "ask"), ("google gemini", "Gemini", "ask"), ("gemini", "Gemini", "ask"), ("perplexity", "Perplexity", "ask"),
    ("figma", "Figma", "design"), ("canva", "Canva", "design"),
    ("gmail", "Gmail", "mail"), ("outlook", "Outlook", "mail"), ("whatsapp", "WhatsApp", "chat"), ("whatsapp web", "WhatsApp", "chat"),
    ("messenger", "Messenger", "chat"), ("discord", "Discord", "chat"), ("google meet", "Google Meet", "meet"), ("zoom", "Zoom", "meet"),
    ("youtube music", "YouTube Music", "music"), ("spotify", "Spotify", "music"), ("soundcloud", "SoundCloud", "music"),
    ("youtube", "YouTube", "video"), ("netflix", "Netflix", "video"), ("prime video", "Prime Video", "video"), ("disney+", "Disney+", "video"), ("twitch", "Twitch", "video"),
    ("daraz", "Daraz", "shop"), ("amazon", "Amazon", "shop"), ("amazon.com", "Amazon", "shop"), ("ebay", "eBay", "shop"), ("etsy", "Etsy", "shop"), ("shein", "Shein", "shop"),
];
/// Words in a video or document title that mean learning. Whole words only.
const LESSON: [&str; 14] = ["lecture", "lectures", "tutorial", "tutorials", "course", "lesson", "lessons", "exam", "exams", "homework", "assignment", "syllabus", "revision", "thesis"];

#[derive(Clone, PartialEq, Debug)]
pub struct Thing {
    pub kind: &'static str,
    pub name: String,
}
fn thing(kind: &'static str, name: &str) -> Option<Thing> {
    Some(Thing { kind, name: name.into() })
}

/// None means: say nothing about this one.
pub fn kind(exe: &str, title: &str, scroll: bool) -> Option<Thing> {
    let exe = exe.to_lowercase();
    let exe = exe.trim_end_matches(".exe");
    let whole = title.to_lowercase();
    // private windows are private
    if ["inprivate", "incognito", "private browsing"].iter().any(|w| whole.contains(w)) {
        return None;
    }
    if scroll {
        return thing("scroll", "");
    }
    let lesson = whole.split(|c: char| !c.is_alphanumeric()).any(|w| LESSON.contains(&w));
    if is_browser(exe) {
        let p = parts(exe, title);
        // a Mac gives no titles until it is allowed to
        if p.is_empty() {
            return thing("browse", "");
        }
        let (first, last) = (plain(p.first()?), plain(p.last()?));
        let site = SITES.iter().find(|s| last == s.0).or_else(|| SITES.iter().find(|s| first == s.0));
        return match site {
            Some(s) if lesson && ["video", "write", "files"].contains(&s.2) => thing("study", s.1),
            Some(s) => thing(s.2, s.1),
            None if lesson || last.ends_with(".pdf") || first.ends_with(".pdf") => thing("study", ""),
            // any other page: no guess, and nothing about it is said
            None => thing("browse", ""),
        };
    }
    // Store apps all run inside one program, so there the title is the name
    let own = if exe == "applicationframehost" { whole.rsplit(" - ").next().unwrap_or("").trim() } else { exe };
    // the desktop and the taskbar are not something you opened
    if own == "explorer" && (whole.is_empty() || whole == "program manager") {
        return None;
    }
    if (own == "javaw" || own == "java") && whole.starts_with("minecraft") {
        return thing("mine", "Minecraft");
    }
    if let Some(a) = APPS.iter().find(|a| a.0 == own) {
        return if lesson && a.2 == "write" { thing("study", a.1) } else { thing(a.2, a.1) };
    }
    const SYSTEM: [&str; 12] = ["", "searchhost", "searchapp", "startmenuexperiencehost", "shellexperiencehost", "lockapp", "textinputhost", "dwm", "loginwindow", "dock", "spotlight", "minecraft_pets"];
    if SYSTEM.contains(&own) { None } else { thing("other", "") }
}

#[derive(serde::Serialize, Clone, PartialEq, Debug)]
pub struct Remark {
    pub what: &'static str, // open, keep
    pub kind: &'static str,
    pub name: String,
    pub mins: i64,
}

#[derive(Default)]
pub struct Watcher {
    front: Option<Thing>,
    since: i64,
    told: bool,
    last: i64,
    seen: Vec<(String, i64)>,
    // the study or work session that is going on
    busy: Option<&'static str>,
    spent: i64,
    left: i64,
    praised: i64,
    tick: i64,
}
/// Studying is praised, everything else that makes something is cheered on.
fn effort(kind: &str) -> Option<&'static str> {
    match kind {
        "study" => Some("study"),
        "work" | "write" | "code" | "design" => Some("work"),
        _ => None,
    }
}
fn due(mins: i64) -> i64 {
    // the last of 10, 25, 50, 80, 110... that has passed
    if mins >= 50 { 50 + (mins - 50) / 30 * 30 } else if mins >= 25 { 25 } else if mins >= 10 { 10 } else { 0 }
}
impl Watcher {
    /// Runs about once a second.
    pub fn step(&mut self, now: i64, front: Option<Thing>, here: bool) -> Option<Remark> {
        let gap = now - self.tick;
        self.tick = now;
        let jumped = !(0..=60).contains(&gap); // just started, or the laptop slept
        if jumped {
            (self.busy, self.spent, self.praised) = (None, 0, 0);
        }
        if front != self.front {
            (self.front, self.since, self.told) = (front, now, false);
        }
        let on = self.front.as_ref().filter(|_| here).and_then(|f| effort(f.kind));
        if let Some(k) = on {
            if self.busy.is_none() {
                (self.spent, self.praised) = (0, 0);
            }
            (self.busy, self.left) = (Some(k), now);
            if !jumped {
                self.spent += gap;
            }
        } else if self.busy.is_some() && now - self.left > BREAK {
            self.busy = None;
        }
        if !here || now - self.last < BETWEEN {
            return None;
        }
        if let (Some(k), Some(m)) = (on, Some(due(self.spent / 60)).filter(|m| *m > self.praised)) {
            (self.praised, self.last, self.told) = (m, now, true);
            return Some(Remark { what: "keep", kind: k, name: String::new(), mins: m });
        }
        let f = self.front.clone()?;
        if self.told || now - self.since < SETTLE {
            return None;
        }
        self.told = true;
        let key = format!("{} {}", f.kind, f.name);
        self.seen.retain(|s| now - s.1 < SAME);
        if self.seen.iter().any(|s| s.0 == key) {
            return None;
        }
        self.seen.push((key, now));
        self.last = now;
        Some(Remark { what: "open", kind: f.kind, name: f.name, mins: 0 })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn k(exe: &str, title: &str) -> String {
        kind(exe, title, false).map_or("-".into(), |t| format!("{} {}", t.kind, t.name).trim().to_string())
    }
    #[test]
    fn it_knows_what_you_opened_on_both_systems() {
        for (exe, title, want) in [
            ("WINWORD.EXE", "Essay.docx - Word", "write Word"),
            ("Microsoft Word", "Essay", "write Word"),
            ("WINWORD.EXE", "Biology assignment.docx - Word", "study Word"),
            ("Code.exe", "main.rs - pets - Visual Studio Code", "code VS Code"),
            ("Code", "main.rs", "code VS Code"),
            ("chrome.exe", "Inbox (3) - someone - Gmail - Google Chrome", "mail Gmail"),
            ("Safari", "Untitled document - Google Docs", "write Google Docs"),
            ("chrome", "Photosynthesis lecture 4 - YouTube - Google Chrome - Toffee", "study YouTube"),
            ("chrome.exe", "Funny cats - YouTube - Google Chrome", "video YouTube"),
            ("msedge.exe", "chapter3.pdf - Personal - Microsoft\u{200b} Edge", "study"),
            ("chrome.exe", "Cell (biology) - Wikipedia - Google Chrome", "study Wikipedia"),
            ("firefox.exe", "My bank — Mozilla Firefox", "browse"),
            ("ApplicationFrameHost.exe", "Calculator", "work Calculator"),
            ("javaw.exe", "Minecraft 1.21", "mine Minecraft"),
            ("explorer.exe", "Downloads", "files your files"),
            ("Finder", "", "files Finder"),
            ("SomethingNew.exe", "Hello", "other"),
        ] {
            assert_eq!(k(exe, title), want, "{exe} {title}");
        }
    }
    #[test]
    fn some_things_are_never_mentioned() {
        for (exe, title) in [("chrome.exe", "Gmail - Google Chrome (Incognito)"), ("msedge.exe", "New tab - [InPrivate] - Microsoft Edge"), ("explorer.exe", "Program Manager"), ("explorer.exe", ""), ("SearchHost.exe", "Search"), ("loginwindow", "")] {
            assert_eq!(k(exe, title), "-", "{exe} {title}");
        }
        assert_eq!(kind("chrome.exe", "Instagram - Google Chrome", true).unwrap().kind, "scroll");
    }
    fn live(w: &mut Watcher, now: &mut i64, secs: i64, t: Option<Thing>) -> Vec<Remark> {
        (0..secs).filter_map(|_| { *now += 1; w.step(*now, t.clone(), true) }).collect()
    }
    #[test]
    fn opening_things_gets_a_comment_but_not_a_flood() {
        let (mut w, mut n) = (Watcher::default(), 1_000_000);
        let (word, mail) = (thing("write", "Word"), thing("mail", "Gmail"));
        assert_eq!(live(&mut w, &mut n, 30, mail.clone()).len(), 1);
        assert_eq!(live(&mut w, &mut n, 1, word.clone()).len(), 0, "a glance is not opening it");
        assert_eq!(live(&mut w, &mut n, 30, mail.clone()).len(), 0, "same app, too soon");
        let r = live(&mut w, &mut n, 30, word.clone());
        assert_eq!((r.len(), r[0].what, r[0].name.as_str()), (1, "open", "Word"));
        // back and forth between two apps
        let mut all = 0;
        for _ in 0..6 {
            all += live(&mut w, &mut n, 5, mail.clone()).len() + live(&mut w, &mut n, 5, word.clone()).len();
        }
        assert_eq!(all, 0);
    }
    #[test]
    fn a_quick_switch_still_gets_its_comment_a_little_later() {
        let (mut w, mut n) = (Watcher::default(), 1_000_000);
        live(&mut w, &mut n, 5, thing("mail", "Gmail"));
        assert_eq!(live(&mut w, &mut n, 30, thing("music", "Spotify")).len(), 1);
    }
    #[test]
    fn studying_is_praised_as_it_goes_on() {
        let (mut w, mut n) = (Watcher::default(), 1_000_000);
        let study = thing("study", "Anki");
        let mut got: Vec<i64> = live(&mut w, &mut n, 12 * 60, study.clone()).iter().filter(|r| r.what == "keep").map(|r| r.mins).collect();
        live(&mut w, &mut n, 60, thing("music", "Spotify")); // a song does not end it
        got.extend(live(&mut w, &mut n, 75 * 60, study.clone()).iter().filter(|r| r.what == "keep").map(|r| r.mins));
        assert_eq!(got, [10, 25, 50, 80]);
        live(&mut w, &mut n, 10 * 60, None);
        assert_eq!(live(&mut w, &mut n, 11 * 60, study).iter().filter(|r| r.what == "keep").count(), 1, "a new session starts again");
    }
    #[test]
    fn nobody_talks_to_an_empty_chair() {
        let mut w = Watcher::default();
        assert!((0..4000).all(|i| w.step(1_000_000 + i, thing("study", "Anki"), false).is_none()));
    }
}
