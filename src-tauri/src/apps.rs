// What sort of thing did you just open? The pets only ever hear a kind ("study") and the
// app's name ("Word"), never the title of the window. To notice "another video", a title is
// boiled down to one number that cannot be turned back. Nothing here is written down.
//
// `kind` is one look at the window in front. `Watcher` decides when it is worth a comment:
//   open   something new is in front, for a moment at least, and not the same app over and over
//   keep   you have been studying or working for 10, 25, 50, 80... minutes
//   next   another video, song or page in the same place
//   stay   still there after a while
//   again  back for the third time in ten minutes
//   hop    a lot of different things in one minute
// `Battery` does the same for the charger. How often they speak is up to the person (`chatty`).

use crate::sites::{is_browser, parts, plain};

const SETTLE: i64 = 2; // seconds in front before it counts as opened
/// How talkative they are: 1 sometimes, 2 often, 3 about everything.
struct Pace {
    between: i64, // seconds between two comments
    same: i64,    // the same app again is only news after this long
    next: i64,    // seconds between comments on a new page in the same place; 0 is never
    stay: i64,    // seconds between comments while nothing changes; 0 is never
}
const PACE: [Pace; 3] = [
    Pace { between: 30, same: 20 * 60, next: 0, stay: 0 },
    Pace { between: 8, same: 4 * 60, next: 90, stay: 15 * 60 },
    Pace { between: 6, same: 60, next: 20, stay: 4 * 60 },
];
const PAGE: i64 = 3; // seconds before a new page counts: titles change while a page loads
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
    ("taskmgr", "Task Manager", "task"), ("activity monitor", "Activity Monitor", "task"),
    ("systemsettings", "Settings", "settings"), ("settings", "Settings", "settings"), ("system settings", "Settings", "settings"), ("system preferences", "Settings", "settings"),
    ("snippingtool", "the snipping tool", "shot"), ("screenclippinghost", "the snipping tool", "shot"), ("screenshot", "a screenshot", "shot"),
    ("capcut", "CapCut", "design"), ("adobe premiere pro", "Premiere", "design"), ("afterfx", "After Effects", "design"), ("davinci resolve", "DaVinci", "design"), ("resolve", "DaVinci", "design"),
    ("obs64", "OBS", "shot"), ("obs", "OBS", "shot"), ("preview", "Preview", "files"), ("app store", "the App Store", "shop"), ("microsoft store", "the Store", "shop"),
    ("valorant-win64-shipping", "Valorant", "game"), ("leagueclientux", "League", "game"), ("league of legends", "League", "game"), ("gta5", "GTA", "game"), ("cs2", "Counter-Strike", "game"), ("roblox", "Roblox", "game"),
    ("fortniteclient-win64-shipping", "Fortnite", "game"), ("genshinimpact", "Genshin", "game"), ("stardew valley", "Stardew Valley", "game"), ("ts4_x64", "The Sims", "game"),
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
    ("google search", "Google", "search"), ("google", "Google", "search"), ("bing", "Bing", "search"), ("duckduckgo", "DuckDuckGo", "search"),
    ("new tab", "", "newtab"), ("start page", "", "newtab"), ("google maps", "Google Maps", "maps"), ("airbnb", "Airbnb", "maps"), ("booking.com", "Booking", "maps"),
    ("foodpanda", "foodpanda", "food"), ("uber eats", "Uber Eats", "food"), ("doordash", "DoorDash", "food"), ("zomato", "Zomato", "food"),
    ("bbc news", "BBC News", "news"), ("cnn", "CNN", "news"), ("dawn.com", "Dawn", "news"), ("the new york times", "the Times", "news"), ("the guardian", "the Guardian", "news"), ("geo news", "Geo News", "news"),
    ("medium", "Medium", "news"), ("espncricinfo.com", "Cricinfo", "sport"), ("espncricinfo", "Cricinfo", "sport"), ("espn", "ESPN", "sport"), ("cricbuzz.com", "Cricbuzz", "sport"),
    ("pinterest", "Pinterest", "photos"), ("google photos", "Google Photos", "photos"), ("youtube studio", "YouTube Studio", "work"), ("google translate", "Translate", "study"), ("google keep", "Keep", "write"),
    ("overleaf", "Overleaf", "write"), ("overleaf, online latex editor", "Overleaf", "write"), ("capcut", "CapCut", "design"), ("behance", "Behance", "design"), ("dribbble", "Dribbble", "design"),
    ("microsoft teams", "Teams", "meet"), ("slack", "Slack", "chat"), ("temu", "Temu", "shop"), ("aliexpress", "AliExpress", "shop"), ("chess.com", "Chess", "game"), ("roblox", "Roblox", "game"),
    ("daraz", "Daraz", "shop"), ("amazon", "Amazon", "shop"), ("amazon.com", "Amazon", "shop"), ("ebay", "eBay", "shop"), ("etsy", "Etsy", "shop"), ("shein", "Shein", "shop"),
];
/// Words in a video or document title that mean learning. Whole words only.
const LESSON: [&str; 14] = ["lecture", "lectures", "tutorial", "tutorials", "course", "lesson", "lessons", "exam", "exams", "homework", "assignment", "syllabus", "revision", "thesis"];

#[derive(Clone, PartialEq, Debug)]
pub struct Thing {
    pub kind: &'static str,
    pub name: String,
    /// tells one page from another, and nothing else about it
    page: u64,
}
impl Thing {
    fn same(&self, t: &Thing) -> bool {
        self.kind == t.kind && self.name == t.name
    }
}
fn thing(kind: &'static str, name: &str) -> Option<Thing> {
    Some(Thing { kind, name: name.into(), page: 0 })
}
/// Letters only: "(3) Inbox" and "(4) Inbox" are the same page, and so is a running clock.
fn mark(title: &str) -> u64 {
    use std::hash::{BuildHasher, Hasher};
    static KEY: std::sync::OnceLock<std::hash::RandomState> = std::sync::OnceLock::new();
    let mut h = KEY.get_or_init(Default::default).build_hasher(); // another key each time the app starts
    title.chars().filter(|c| c.is_alphabetic()).for_each(|c| h.write_u32(c as u32));
    h.finish()
}

/// None means: say nothing about this one.
pub fn kind(exe: &str, title: &str, scroll: bool) -> Option<Thing> {
    let mut t = sort(exe, title, scroll)?;
    t.page = mark(title);
    Some(t)
}
fn sort(exe: &str, title: &str, scroll: bool) -> Option<Thing> {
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
        // "cats - Search" is Bing, "cats at DuckDuckGo" is the other one
        if last == "search" || last.ends_with(" at duckduckgo") {
            return thing("search", "");
        }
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
    pub what: &'static str, // open, keep, next, stay, again, hop, power
    pub kind: &'static str,
    pub name: String,
    pub mins: i64, // minutes, or how many times (again, hop), or percent (power)
}

/// The charger goes in, comes out, or is badly needed.
#[derive(Default)]
pub struct Battery {
    was: Option<bool>,
    low: bool,
    full: bool,
}
impl Battery {
    pub fn step(&mut self, now: Option<(u8, bool)>) -> Option<Remark> {
        let (percent, plugged) = now?;
        let was = self.was.replace(plugged);
        if was.is_none() {
            self.full = percent >= 100; // full since before we started: not news
        }
        if plugged || percent > 25 {
            self.low = false;
        }
        if !plugged || percent < 90 {
            self.full = false;
        }
        let kind = if !plugged && percent <= 20 && !self.low {
            self.low = true;
            "low"
        } else if was.is_some_and(|w| w != plugged) {
            if plugged { "plug" } else { "unplug" }
        } else if plugged && percent >= 100 && !self.full && was.is_some() {
            self.full = true;
            "full"
        } else {
            return None;
        };
        Some(Remark { what: "power", kind, name: String::new(), mins: percent.into() })
    }
}

#[derive(Default)]
pub struct Watcher {
    front: Option<Thing>,
    since: i64,
    told: bool,
    last: i64,
    seen: Vec<(String, i64)>,
    // every visit of the last ten minutes, and every change of the last one
    visits: Vec<(String, i64)>,
    hops: Vec<i64>,
    hopped: i64,
    page_since: i64,
    page_told: bool,
    page_last: i64,
    stay_last: i64,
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
    pub fn step(&mut self, now: i64, front: Option<Thing>, here: bool, chatty: u8) -> Option<Remark> {
        let pace = &PACE[usize::from(chatty.clamp(1, 3)) - 1];
        let all = chatty >= 3;
        let gap = now - self.tick;
        self.tick = now;
        let jumped = !(0..=60).contains(&gap); // just started, or the laptop slept
        if jumped {
            (self.busy, self.spent, self.praised) = (None, 0, 0);
        }
        match (&front, &self.front) {
            (Some(a), Some(b)) if a.same(b) => {
                if a.page != b.page {
                    (self.page_since, self.page_told) = (now, false);
                    self.front = front;
                }
            }
            (None, None) => {}
            _ => {
                if front.is_some() {
                    self.hops.push(now);
                }
                (self.front, self.since, self.told, self.page_told, self.stay_last) = (front, now, false, true, now);
            }
        }
        if jumped || !here {
            self.stay_last = now;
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
        if !here || now - self.last < pace.between {
            return None;
        }
        if let (Some(k), Some(m)) = (on, Some(due(self.spent / 60)).filter(|m| *m > self.praised)) {
            (self.praised, self.last, self.told) = (m, now, true);
            (self.stay_last, self.page_told) = (now, true);
            return Some(Remark { what: "keep", kind: k, name: String::new(), mins: m });
        }
        self.hops.retain(|t| now - t < 60);
        if all && self.hops.len() >= 8 && now - self.hopped > 5 * 60 {
            (self.hopped, self.last, self.told) = (now, now, true);
            return Some(Remark { what: "hop", kind: "hop", name: String::new(), mins: self.hops.len() as i64 });
        }
        let f = self.front.clone()?;
        let say = |what, mins| Some(Remark { what, kind: f.kind, name: f.name.clone(), mins });
        if !self.told {
            if now - self.since < SETTLE {
                return None;
            }
            self.told = true;
            let key = format!("{} {}", f.kind, f.name);
            self.visits.retain(|v| now - v.1 < 10 * 60);
            self.visits.push((key.clone(), now));
            self.seen.retain(|s| now - s.1 < pace.same);
            if let Some(s) = self.seen.iter_mut().find(|s| s.0 == key) {
                let times = self.visits.iter().filter(|v| v.0 == key).count() as i64;
                if all && times >= 3 && now - s.1 > 30 {
                    (s.1, self.last) = (now, now);
                    return say("again", times);
                }
                return None;
            }
            self.seen.push((key, now));
            (self.last, self.page_last) = (now, now);
            return say("open", 0);
        }
        // a chat, a call or a game changes its title for reasons of its own
        let pages = !["chat", "mail", "meet", "game", "mine", "ask", "task", "settings", "newtab", "scroll", "other"].contains(&f.kind);
        if pages && !self.page_told && pace.next > 0 && now - self.page_since >= PAGE {
            self.page_told = true;
            if now - self.page_last >= pace.next {
                (self.last, self.page_last, self.stay_last) = (now, now, now);
                return say("next", 0);
            }
        }
        // nobody talks through a call
        if pace.stay > 0 && f.kind != "meet" && now - self.stay_last >= pace.stay {
            (self.last, self.stay_last) = (now, now);
            return say("stay", (now - self.since) / 60);
        }
        None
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
            ("chrome.exe", "how to boil an egg - Google Search - Google Chrome", "search Google"),
            ("msedge.exe", "egg - Search - Personal - Microsoft\u{200b} Edge", "search"),
            ("chrome.exe", "New Tab - Google Chrome", "newtab"),
            ("Taskmgr.exe", "Task Manager", "task Task Manager"),
            ("ApplicationFrameHost.exe", "Settings", "settings Settings"),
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
        lively(w, now, secs, t, 2)
    }
    fn lively(w: &mut Watcher, now: &mut i64, secs: i64, t: Option<Thing>, chatty: u8) -> Vec<Remark> {
        (0..secs).filter_map(|_| { *now += 1; w.step(*now, t.clone(), true, chatty) }).collect()
    }
    fn whats(r: &[Remark]) -> Vec<&str> {
        r.iter().map(|r| r.what).collect()
    }
    #[test]
    fn another_video_is_news_but_a_new_number_is_not() {
        let tab = |t: &str| kind("chrome.exe", &format!("{t} - YouTube - Google Chrome"), false);
        let (mut w, mut n) = (Watcher::default(), 1_000_000);
        assert_eq!(whats(&lively(&mut w, &mut n, 30, tab("Cats"), 3)), ["open"]);
        assert_eq!(whats(&lively(&mut w, &mut n, 30, tab("Dogs"), 3)), ["next"]);
        assert!(lively(&mut w, &mut n, 30, tab("(1) Dogs"), 3).is_empty(), "only a notification");
        assert!(lively(&mut w, &mut n, 2, tab("Loading"), 3).is_empty());
        assert!(lively(&mut w, &mut n, 5, tab("Birds"), 1).is_empty(), "not when they should hold back");
        let mail = |t: &str| kind("chrome.exe", &format!("{t} - me - Gmail - Google Chrome"), false);
        assert_eq!(whats(&lively(&mut w, &mut n, 30, mail("Inbox"), 3)), ["open"]);
        assert!(lively(&mut w, &mut n, 30, mail("A private subject"), 3).is_empty(), "letters are not commented on");
    }
    #[test]
    fn they_notice_when_you_stay_come_back_or_hop_around() {
        let (mut w, mut n) = (Watcher::default(), 1_000_000);
        let (game, music) = (thing("game", "Steam"), thing("music", "Spotify"));
        let r = lively(&mut w, &mut n, 13 * 60, game.clone(), 3);
        assert_eq!(whats(&r), ["open", "stay", "stay", "stay"]);
        assert_eq!(r[3].mins, 12);
        assert_eq!(whats(&lively(&mut w, &mut n, 13 * 60, music.clone(), 1)), ["open"], "sometimes means sometimes");
        assert_eq!(whats(&lively(&mut w, &mut n, 13 * 60, thing("meet", "Zoom"), 3)), ["open"], "quiet in a call");
        let mut w = Watcher::default();
        let mut all = vec![];
        for _ in 0..4 {
            all.extend(lively(&mut w, &mut n, 14, game.clone(), 3));
            all.extend(lively(&mut w, &mut n, 14, music.clone(), 3));
        }
        assert!(all.iter().any(|r| r.what == "again" && r.mins >= 3), "{all:?}");
        let mut w = Watcher::default();
        let mut all = vec![];
        for _ in 0..8 {
            all.extend(lively(&mut w, &mut n, 1, game.clone(), 3));
            all.extend(lively(&mut w, &mut n, 1, music.clone(), 3));
        }
        assert_eq!(whats(&all), ["hop"]);
    }
    #[test]
    fn the_charger_is_noticed_once() {
        let mut b = Battery::default();
        let mut go = |p, on| b.step(Some((p, on))).map(|r| r.kind);
        assert_eq!(go(60, false), None, "how it was at the start is not news");
        assert_eq!((go(60, true), go(61, true), go(61, false)), (Some("plug"), None, Some("unplug")));
        assert_eq!((go(20, false), go(19, false), go(18, true)), (Some("low"), None, Some("plug")));
        assert_eq!((go(100, true), go(100, true)), (Some("full"), None));
        assert_eq!(Battery::default().step(None), None, "a desktop computer");
        let mut b = Battery::default();
        assert!((0..5).all(|_| b.step(Some((100, true))).is_none()), "always plugged in");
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
        assert!((0..4000).all(|i| w.step(1_000_000 + i, thing("study", "Anki"), false, 3).is_none()));
    }
}
