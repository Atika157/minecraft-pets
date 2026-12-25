// minecraft_pets's brain: every rule, and nothing about drawing or windows.
//
// The highest true row wins:
//   full     a full-screen film, game or slides   -> the pets hide, and no break is earned
//   away     no input for 5 minutes               -> everyone naps
//   angry    MORE than `angry_min` (7) minutes of scrolling
//   worried  a scroll site open for 1 minute      -> Scrollu arrives
//   sad      a scroll site is open                -> at once, even at bedtime or during focus
//   bed      past bedtime
//   thirsty  no glass for `water_min` minutes
//   tired    `eye_min` minutes without a 20 second break
//   stretch  `stretch_min` minutes without a stretch
//   happy    none of these
//
// Time is always passed in (`Clock`), so the tests can live through a whole day in a moment.

use serde::{Deserialize, Serialize};
use crate::watch::Blind;
use std::{collections::BTreeMap, fs, path::PathBuf};

pub const PETS: [&str; 5] = ["toffee", "rani", "panda", "foxi", "malai"];
pub const WEAR_AT: [u32; 5] = [20, 50, 110, 220, 260];
pub const AWAY: u64 = 300;
pub const EYE_SECS: u64 = 20;
const EATS_AT: u64 = 600;
const FORGET_SCROLL: u64 = 120; // a quick tab switch does not reset the timer
const GLASS_GAP: i64 = 20 * 60; // one glass counts at most this often
const ASLEEP_GAP: i64 = 60; // a hole this long between ticks means the laptop slept

pub fn default_sites() -> Vec<String> {
    ["instagram", "tiktok", "facebook", "x", "reddit", "snapchat", "youtube shorts", "threads", "tumblr", "9gag"].map(String::from).to_vec()
}

#[derive(Serialize, Deserialize, Clone, PartialEq, Debug)]
#[serde(default)]
pub struct Settings {
    pub pets: Vec<String>,
    pub worn: BTreeMap<String, u8>,
    pub size: u32,     // percent, 60 to 200
    pub theme: String, // light, dark, auto
    pub page: String, // the background: "blush" or "#rrggbb"
    pub accent: String, // buttons and panels: berry, plum, rose, sage or "#rrggbb"
    pub ground: bool,
    pub tricks: bool,
    /// may they stroll about? Off: they sit still where you put them, which costs almost nothing.
    /// (Up to 0.3.0 this was "sticky", the other way round and off, so old files start still too.)
    pub walk: bool,
    pub follow: bool, // do they look at the mouse, and chase it when they may walk?
    pub comments: bool, // may they say something about what you do?
    pub chatty: u8, // how much: 1 sometimes, 2 often, 3 about everything
    pub autostart: bool,
    pub updates: bool, // look for a new version once a day
    pub water_min: u64,
    pub water_goal: u32,
    pub eye_min: u64,
    pub stretch_min: u64,
    pub focus_min: u64,
    pub bed_on: bool,
    pub bed: (u32, u32),
    pub wake: (u32, u32),
    pub scroll_on: bool,
    pub roast: bool, // one comment after another while you scroll
    pub angry_min: u64,
    pub scrollu_on: bool, // may Scrollu walk onto the screen?
    pub scrollu_min: u64, // minutes of scrolling before Scrollu comes
    pub sites: Vec<String>,
    /// has the list been offered the sites that were added in 0.3.1? Missing in older files.
    #[serde(default)]
    pub sites_new: bool,
    /// where a flower was moved to: "water3" -> x, z
    pub garden: BTreeMap<String, (f32, f32)>,
}
impl Default for Settings {
    fn default() -> Self {
        Settings {
            pets: vec!["toffee".into(), "rani".into(), "malai".into()],
            worn: BTreeMap::new(),
            size: 100,
            theme: "light".into(),
            page: "blush".into(),
            accent: "berry".into(),
            ground: false,
            tricks: true,
            walk: false,
            follow: false,
            comments: true,
            chatty: 3,
            autostart: false,
            updates: true,
            water_min: 60,
            water_goal: 8,
            eye_min: 20,
            stretch_min: 90,
            focus_min: 25,
            bed_on: true,
            bed: (23, 30),
            wake: (6, 0),
            scroll_on: true,
            roast: true,
            angry_min: 7,
            scrollu_on: true,
            scrollu_min: 1,
            sites: default_sites(),
            sites_new: true,
            garden: BTreeMap::new(),
        }
    }
}
/// "#rrggbb", in small letters
fn is_colour(s: &str) -> bool {
    s.len() == 7 && s.starts_with('#') && s[1..].bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f'))
}
impl Settings {
    /// Nothing the settings window or a hand-edited file says can break the app.
    fn tidy(&mut self, sparks: u32) {
        self.pets.retain(|p| PETS.contains(&p.as_str()));
        let mut seen = vec![];
        self.pets.retain(|p| !seen.contains(p) && { seen.push(p.clone()); true });
        if self.pets.is_empty() {
            self.pets.push(PETS[0].into());
        }
        self.worn.retain(|p, n| PETS.contains(&p.as_str()) && (1..=5).contains(n) && sparks >= WEAR_AT[*n as usize - 1]);
        self.size = self.size.clamp(60, 200);
        self.chatty = self.chatty.clamp(1, 3);
        if !["light", "dark", "auto"].contains(&self.theme.as_str()) {
            self.theme = "light".into();
        }
        self.water_min = self.water_min.clamp(15, 240);
        self.water_goal = self.water_goal.clamp(1, 20);
        self.eye_min = self.eye_min.clamp(10, 120);
        self.stretch_min = self.stretch_min.clamp(30, 300);
        self.focus_min = self.focus_min.clamp(10, 90);
        self.angry_min = self.angry_min.clamp(2, 120);
        self.scrollu_min = self.scrollu_min.clamp(1, self.angry_min);
        if self.page != "blush" && !is_colour(&self.page) {
            self.page = "blush".into();
        }
        if !["berry", "plum", "rose", "sage"].contains(&self.accent.as_str()) && !is_colour(&self.accent) {
            self.accent = "berry".into();
        }
        for t in [&mut self.bed, &mut self.wake] {
            *t = (t.0.min(23), t.1.min(59));
        }
        if !self.sites_new {
            self.sites_new = true;
            for site in ["threads", "tumblr", "9gag"] {
                if !self.sites.is_empty() && !self.sites.iter().any(|s| s == site) {
                    self.sites.push(site.into());
                }
            }
        }
        self.sites = self.sites.iter().map(|s| crate::sites::tidy(s)).filter(|s| !s.is_empty()).collect();
        // "https://instagram.com" and "instagram" are the same place
        let mut seen = vec![];
        self.sites.retain(|s| !seen.contains(s) && { seen.push(s.clone()); true });
        self.garden.retain(|k, p| k.len() < 12 && p.0.abs() <= 40.0 && p.1.abs() <= 40.0);
        while self.garden.len() > 80 {
            self.garden.pop_last();
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Default, PartialEq, Debug)]
#[serde(default)]
pub struct Day {
    pub date: String,
    pub water: u32,
    pub eye: u32,
    pub stretch: u32,
    pub focus: u32,
    pub escape: u32,
    pub screen_secs: u64,
    pub scroll_secs: u64,
    /// when each good habit happened; only kept for today
    pub events: Vec<(i64, String)>,
}

#[derive(Serialize, Deserialize, Clone, Default)]
#[serde(default)]
pub struct Saved {
    pub settings: Settings,
    pub today: Day,
    pub history: Vec<Day>, // older days, newest last
    pub sparks: u32,
    pub last_water: i64,
    pub last_glass: i64,
    pub quiet_until: i64,
    /// where each pet was put, from -0.5 (left edge of the screen) to 0.5
    pub spots: BTreeMap<String, f32>,
}

#[derive(Serialize, Clone)]
pub struct Snapshot {
    pub reason: &'static str,
    pub hidden: bool,
    /// the person chose "Hide the pets"
    pub put_away: bool,
    /// a browser is open that we may not look into (macOS)
    pub blind: Option<Blind>,
    /// what "undo" would take back
    pub undo: Option<&'static str>,
    pub quiet: bool,
    pub site: Option<String>,
    pub scroll_secs: u64,
    pub eaten: u64,
    pub water_mins: i64,
    pub focus_left: i64,
    pub eye_left: u64, // minutes until the next eye break and stretch
    pub stretch_left: u64,
    pub settings: Settings,
    pub spots: BTreeMap<String, f32>,
    pub today: Day,
    pub history: Vec<Day>,
    pub sparks: u32,
}

#[derive(Clone)]
pub struct Clock {
    pub now: i64,
    pub minute: u32,
    pub date: String,
}
impl Clock {
    pub fn real() -> Self {
        use chrono::Timelike;
        let t = chrono::Local::now();
        Clock { now: t.timestamp(), minute: t.hour() * 60 + t.minute(), date: t.format("%Y-%m-%d").to_string() }
    }
}

/// What the computer looks like this second.
#[derive(Default, Clone)]
pub struct Seen {
    pub idle: u64,
    pub site: Option<String>,
    pub full: bool,
}

pub struct Brain {
    pub saved: Saved,
    path: Option<PathBuf>,
    pub reason: &'static str,
    pub hidden: bool,
    last: i64,
    screen: u64,
    sitting: u64,
    scroll: u64,
    off: u64,
    escaped: bool,
    pub site: Option<String>,
    focus_end: i64,
    pub dirty: bool,
    pub put_away: bool,
    undo: Option<Undo>,
}
/// Everything one press changed, so a wrong press can be taken back.
struct Undo {
    kind: &'static str,
    at: i64,
    /// did it earn sparks, or was the daily limit reached?
    paid: bool,
    last_water: i64,
    last_glass: i64,
    sitting: u64,
}
const UNDO_FOR: i64 = 10 * 60;

impl Brain {
    pub fn load(path: PathBuf, c: &Clock) -> Self {
        let mut saved = Saved::default();
        if let Ok(text) = fs::read_to_string(&path) {
            match serde_json::from_str(&text) {
                Ok(s) => saved = s,
                // never throw someone's sparks away: keep the damaged file next to the new one
                Err(_) => { let _ = fs::copy(&path, path.with_extension("damaged.json")); }
            }
        }
        Self::with(saved, Some(path), c)
    }
    fn with(mut saved: Saved, path: Option<PathBuf>, c: &Clock) -> Self {
        let n = saved.sparks;
        saved.settings.tidy(n);
        // the hours the app was closed are not hours without water
        saved.last_water = c.now;
        let mut b = Brain { saved, path, reason: "happy", hidden: false, last: c.now, screen: 0, sitting: 0, scroll: 0, off: 0, escaped: false, site: None, focus_end: 0, dirty: true, put_away: false, undo: None };
        b.new_day(c);
        b
    }
    pub fn save(&mut self) {
        self.dirty = false;
        let Some(path) = &self.path else { return };
        if let Some(dir) = path.parent() {
            let _ = fs::create_dir_all(dir);
        }
        // write a copy first, then swap, so a crash can never leave half a file
        let tmp = path.with_extension("tmp");
        if let Ok(s) = serde_json::to_string_pretty(&self.saved) {
            if fs::write(&tmp, s).is_ok() {
                let _ = fs::rename(&tmp, path);
            }
        }
    }

    pub fn snapshot(&self, c: &Clock) -> Snapshot {
        Snapshot {
            reason: self.reason,
            hidden: self.hidden,
            put_away: self.put_away,
            blind: if self.saved.settings.scroll_on { crate::watch::blind() } else { None },
            undo: self.can_undo(c),
            quiet: self.quiet(c),
            site: self.site.clone(),
            scroll_secs: self.scroll,
            eaten: if self.site.is_some() && self.scroll >= EATS_AT { (self.scroll - EATS_AT) / 60 + 1 } else { 0 },
            water_mins: (c.now - self.saved.last_water).max(0) / 60,
            focus_left: (self.focus_end - c.now).max(0),
            eye_left: (self.saved.settings.eye_min * 60).saturating_sub(self.screen).div_ceil(60),
            stretch_left: (self.saved.settings.stretch_min * 60).saturating_sub(self.sitting).div_ceil(60),
            settings: self.saved.settings.clone(),
            spots: self.saved.spots.clone(),
            today: self.saved.today.clone(),
            history: self.saved.history.clone(),
            sparks: self.saved.sparks,
        }
    }

    fn quiet(&self, c: &Clock) -> bool {
        c.now < self.saved.quiet_until
    }
    pub fn hush(&mut self, c: &Clock, minutes: i64) {
        self.saved.quiet_until = if minutes >= 1440 {
            let (h, m) = self.saved.settings.wake;
            let left = (i64::from(h * 60 + m) - i64::from(c.minute)).rem_euclid(1440);
            c.now + if left == 0 { 1440 } else { left } * 60
        } else {
            c.now + minutes.max(0) * 60
        };
        self.dirty = true;
        self.feel(c, 0);
    }
    pub fn change(&mut self, c: &Clock, mut s: Settings) {
        s.tidy(self.saved.sparks);
        self.saved.settings = s;
        self.dirty = true;
        self.feel(c, 0);
    }

    /// Remembers where a pet was put down.
    pub fn put(&mut self, id: &str, x: f32) {
        if PETS.contains(&id) && x.is_finite() {
            self.saved.spots.insert(id.into(), x.clamp(-0.5, 0.5));
            self.dirty = true;
        }
    }

    fn new_day(&mut self, c: &Clock) {
        if self.saved.today.date == c.date {
            return;
        }
        let mut old = std::mem::take(&mut self.saved.today);
        old.events.clear();
        self.undo = None; // yesterday is finished
        if !old.date.is_empty() {
            self.saved.history.push(old);
            let n = self.saved.history.len();
            self.saved.history.drain(..n.saturating_sub(60));
        }
        self.saved.today.date = c.date.clone();
        self.dirty = true;
    }

    /// Adds one good deed. Sparks stop at a daily limit, so nobody can cheat.
    fn deed(&mut self, kind: &'static str) -> &'static str {
        let t = &mut self.saved.today;
        let (n, worth, limit) = match kind {
            "water" => (&mut t.water, 1, 8),
            "eye" => (&mut t.eye, 1, 12),
            "stretch" => (&mut t.stretch, 2, 3),
            "focus" => (&mut t.focus, 3, 8),
            _ => (&mut t.escape, 2, 3),
        };
        *n += 1;
        if *n <= limit {
            self.saved.sparks += worth;
        }
        if t.events.len() < 100 {
            t.events.push((self.last, kind.into()));
        }
        self.dirty = true;
        kind
    }
    pub fn drink(&mut self, c: &Clock) -> &'static str {
        self.new_day(c);
        let since = c.now - self.saved.last_glass;
        if (0..GLASS_GAP).contains(&since) {
            return "again";
        }
        let old = self.remember("water", c);
        self.saved.last_glass = c.now;
        self.saved.last_water = c.now;
        let k = self.deed("water");
        self.undo = Some(old);
        self.feel(c, 0);
        k
    }
    pub fn eye_break(&mut self, c: &Clock) -> &'static str {
        self.new_day(c);
        // pressing the button over and over is not resting your eyes
        let k = if self.screen >= 5 * 60 { self.deed("eye") } else { "rest" };
        self.screen = 0;
        self.feel(c, 0);
        k
    }
    pub fn stretch(&mut self, c: &Clock) -> &'static str {
        self.new_day(c);
        let old = self.remember("stretch", c);
        let k = if self.sitting >= 20 * 60 { self.deed("stretch") } else { "rest" };
        if k == "stretch" {
            self.undo = Some(old);
        }
        self.sitting = 0;
        self.feel(c, 0);
        k
    }
    fn remember(&self, kind: &'static str, c: &Clock) -> Undo {
        let t = &self.saved.today;
        let paid = if kind == "water" { t.water < 8 } else { t.stretch < 3 };
        Undo { kind, at: c.now, paid, last_water: self.saved.last_water, last_glass: self.saved.last_glass, sitting: self.sitting }
    }
    fn can_undo(&self, c: &Clock) -> Option<&'static str> {
        self.undo.as_ref().filter(|u| (0..UNDO_FOR).contains(&(c.now - u.at))).map(|u| u.kind)
    }
    /// Takes back the last glass or stretch: the count, the flower, the sparks and the timer.
    pub fn undo(&mut self, c: &Clock) -> &'static str {
        self.new_day(c);
        if self.can_undo(c).is_none() {
            return "nothing";
        }
        let Some(u) = self.undo.take() else { return "nothing" };
        let t = &mut self.saved.today;
        let (n, worth) = if u.kind == "water" { (&mut t.water, 1) } else { (&mut t.stretch, 2) };
        *n = n.saturating_sub(1);
        if let Some(i) = t.events.iter().rposition(|e| e.1 == u.kind) {
            t.events.remove(i);
        }
        // sparks earned since then for something else stay; past the daily limit there were none
        self.saved.sparks = self.saved.sparks.saturating_sub(worth * u32::from(u.paid));
        if u.kind == "water" {
            (self.saved.last_water, self.saved.last_glass) = (u.last_water, u.last_glass);
        } else {
            self.sitting += u.sitting;
        }
        let n = self.saved.sparks;
        self.saved.settings.tidy(n);
        self.dirty = true;
        self.feel(c, 0);
        "undone"
    }
    /// Starts a focus block, or stops the one that is running.
    pub fn focus(&mut self, c: &Clock) -> bool {
        self.focus_end = if self.focus_end > c.now { 0 } else { c.now + self.saved.settings.focus_min as i64 * 60 };
        self.feel(c, 0);
        self.focus_end > 0
    }

    pub fn bedtime(&self, c: &Clock) -> bool {
        let s = &self.saved.settings;
        let (b, w) = (s.bed.0 * 60 + s.bed.1, s.wake.0 * 60 + s.wake.1);
        s.bed_on && if b > w { c.minute >= b || c.minute < w } else { c.minute >= b && c.minute < w }
    }

    /// Runs about once a second. Returns something to celebrate, if there is one.
    pub fn tick(&mut self, c: &Clock, seen: &Seen) -> Option<&'static str> {
        let gap = c.now - self.last;
        self.last = c.now;
        if !(0..=ASLEEP_GAP).contains(&gap) {
            // the laptop slept, or the clock was changed: a rest, not five missed reminders
            (self.screen, self.sitting, self.scroll, self.off, self.escaped) = (0, 0, 0, 0, false);
            self.saved.last_water = c.now;
            self.focus_end = 0;
            self.site = None;
            self.new_day(c);
            self.feel(c, 0);
            return None;
        }
        self.new_day(c);
        let gap = gap as u64;
        let away = seen.idle >= AWAY && !seen.full;
        let mut cheer = None;

        if away {
            (self.screen, self.sitting) = (0, 0);
        } else {
            self.saved.today.screen_secs += gap;
            self.sitting += gap;
            self.screen += gap;
            // looking away counts by itself, but a film is never a break
            if self.screen >= self.saved.settings.eye_min * 60 && seen.idle >= EYE_SECS && !seen.full {
                self.screen = 0;
                cheer = Some(self.deed("eye"));
            }
        }

        let on = self.saved.settings.scroll_on && !away;
        self.site = seen.site.clone().filter(|_| on);
        if self.site.is_some() {
            if self.off > 0 {
                self.escaped = false;
            }
            self.off = 0;
            self.scroll += gap;
            self.saved.today.scroll_secs += gap;
        } else if self.scroll > 0 {
            self.off += gap;
            if self.scroll >= self.saved.settings.scrollu_min * 60 && !self.escaped && !away && self.off >= 3 {
                self.escaped = true;
                cheer = Some(self.deed("escape"));
            }
            if self.off >= FORGET_SCROLL {
                (self.scroll, self.off, self.escaped) = (0, 0, false);
            }
        }

        if self.focus_end > 0 && c.now >= self.focus_end {
            self.focus_end = 0;
            cheer = Some(self.deed("focus"));
        }
        self.hidden = seen.full;
        self.feel(c, seen.idle);
        cheer
    }

    fn feel(&mut self, c: &Clock, idle: u64) {
        let s = &self.saved.settings;
        let scrolling = self.site.is_some();
        let busy = self.focus_end > c.now;
        self.reason = if self.hidden {
            "happy"
        } else if idle >= AWAY {
            "away"
        } else if self.quiet(c) {
            "happy"
        } else if scrolling && self.scroll > s.angry_min * 60 {
            "angry"
        } else if scrolling && self.scroll >= s.scrollu_min * 60 {
            "worried"
        } else if scrolling {
            "sad"
        } else if busy {
            "happy"
        } else if self.bedtime(c) {
            "bed"
        } else if c.now - self.saved.last_water >= s.water_min as i64 * 60 {
            "thirsty"
        } else if self.screen >= s.eye_min * 60 {
            "tired"
        } else if self.sitting >= s.stretch_min * 60 {
            "stretch"
        } else {
            "happy"
        };
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Life { b: Brain, c: Clock }
    impl Life {
        fn at(h: u32, m: u32) -> Self {
            let c = Clock { now: 1_800_000_000, minute: h * 60 + m, date: "2027-01-15".into() };
            Life { b: Brain::with(Saved::default(), None, &c), c }
        }
        /// Lives through `secs` seconds, one tick each, and returns every celebration.
        fn live(&mut self, secs: u64, seen: Seen) -> Vec<&'static str> {
            (0..secs).filter_map(|_| {
                self.c.now += 1;
                if self.c.now % 60 == 0 { self.c.minute = (self.c.minute + 1) % 1440; }
                self.b.tick(&self.c, &seen)
            }).collect()
        }
    }
    fn work() -> Seen { Seen::default() }
    #[test]
    fn new_sites_are_added_once_and_stay_away_when_removed() {
        let old: Settings = serde_json::from_str(r#"{"sites":["instagram","reddit"]}"#).unwrap();
        assert!(old.roast && !old.sites_new);
        let mut l = Life::at(12, 0);
        l.b.change(&l.c, old);
        assert_eq!(l.b.saved.settings.sites, ["instagram", "reddit", "threads", "tumblr", "9gag"]);
        let mut s = l.b.saved.settings.clone();
        s.sites.retain(|s| s != "threads");
        l.b.change(&l.c, s);
        assert!(!l.b.saved.settings.sites.contains(&"threads".to_string()));
    }
    fn reels() -> Seen { Seen { site: Some("instagram".into()), ..Default::default() } }
    fn film(idle: u64) -> Seen { Seen { idle, full: true, ..Default::default() } }

    #[test]
    fn angry_only_after_more_than_7_minutes() {
        let mut l = Life::at(12, 0);
        l.live(59, reels());
        assert_eq!(l.b.reason, "sad");
        l.live(1, reels());
        assert_eq!(l.b.reason, "worried");
        l.live(6 * 60, reels());
        assert_eq!(l.b.reason, "worried", "exactly 7 minutes is not more than 7");
        l.live(1, reels());
        assert_eq!(l.b.reason, "angry");
        l.live(1, work());
        assert_eq!(l.b.reason, "happy", "they calm down the moment you stop");
    }
    #[test]
    fn sad_the_moment_a_scroll_site_opens() {
        for hour in [12, 23] {
            let mut l = Life::at(hour, 45);
            l.b.tick(&l.c, &reels()); // no time has passed at all
            assert_eq!(l.b.reason, "sad");
            l.b.tick(&l.c, &work());
            assert_ne!(l.b.reason, "sad");
            assert_eq!(l.b.saved.sparks, 0, "a glance earns nothing");
        }
        let mut l = Life::at(12, 0);
        l.b.hush(&l.c, 30);
        l.b.tick(&l.c, &reels());
        assert_eq!(l.b.reason, "happy", "quiet time is quiet");
    }
    #[test]
    fn closing_reels_earns_two_sparks_once() {
        let mut l = Life::at(12, 0);
        l.live(200, reels());
        assert_eq!(l.live(30, work()), ["escape"]);
        assert_eq!(l.b.saved.sparks, 2);
    }
    #[test]
    fn a_quick_tab_switch_does_not_reset_the_timer() {
        let mut l = Life::at(12, 0);
        l.live(400, reels());
        l.live(30, work());
        l.live(30, reels());
        assert_eq!(l.b.reason, "angry");
        l.live(120, work());
        l.live(30, reels());
        assert_eq!(l.b.reason, "sad", "two whole minutes away starts again");
    }
    #[test]
    fn scrollu_eats_one_block_a_minute_after_ten() {
        let mut l = Life::at(12, 0);
        l.live(599, reels());
        assert_eq!(l.b.snapshot(&l.c).eaten, 0);
        l.live(1, reels());
        assert_eq!(l.b.snapshot(&l.c).eaten, 1);
        l.live(120, reels());
        assert_eq!(l.b.snapshot(&l.c).eaten, 3);
    }
    #[test]
    fn ten_quick_presses_are_one_glass() {
        let mut l = Life::at(12, 0);
        let got: Vec<_> = (0..10).map(|_| l.b.drink(&l.c)).collect();
        assert_eq!(got[0], "water");
        assert!(got[1..].iter().all(|k| *k == "again"));
        assert_eq!((l.b.saved.today.water, l.b.saved.sparks), (1, 1));
        l.c.now += GLASS_GAP;
        assert_eq!(l.b.drink(&l.c), "water");
    }
    #[test]
    fn a_wrong_press_can_be_taken_back_once() {
        let mut l = Life::at(12, 0);
        l.live(30 * 60, work());
        let thirst = l.b.saved.last_water;
        l.b.drink(&l.c);
        assert_eq!(l.b.snapshot(&l.c).undo, Some("water"));
        assert_eq!(l.b.undo(&l.c), "undone");
        assert_eq!((l.b.saved.today.water, l.b.saved.sparks, l.b.saved.last_water), (0, 0, thirst));
        assert!(l.b.saved.today.events.is_empty());
        assert_eq!(l.b.undo(&l.c), "nothing");
        assert_eq!(l.b.drink(&l.c), "water", "and the real glass still counts");
        l.live(11 * 60, work());
        assert_eq!(l.b.undo(&l.c), "nothing", "too late");
    }
    #[test]
    fn undo_only_takes_back_what_was_paid() {
        let mut l = Life::at(12, 0);
        for _ in 0..9 { l.c.now += GLASS_GAP; l.b.drink(&l.c); }
        assert_eq!(l.b.saved.sparks, 8);
        l.b.undo(&l.c);
        assert_eq!((l.b.saved.today.water, l.b.saved.sparks), (8, 8), "the ninth glass earned nothing");
        l.live(21 * 60, work());
        let before = l.b.saved.sparks;
        l.b.stretch(&l.c);
        l.b.undo(&l.c);
        assert_eq!((l.b.saved.today.stretch, l.b.saved.sparks), (0, before));
        assert!(l.b.sitting >= 20 * 60, "the stretch timer goes on where it was");
    }
    #[test]
    fn the_same_site_is_listed_once() {
        let mut l = Life::at(12, 0);
        let mut s = l.b.saved.settings.clone();
        s.sites = ["instagram", "x", "https://www.instagram.com/reels", "X.com"].map(String::from).to_vec();
        l.b.change(&l.c, s);
        assert_eq!(l.b.saved.settings.sites, ["instagram", "x"]);
    }
    #[test]
    fn a_film_is_never_an_eye_break() {
        let mut l = Life::at(12, 0);
        l.live(20 * 60 + 5, work());
        assert_eq!(l.b.reason, "tired");
        assert!(l.live(3600, film(3600)).is_empty());
        assert!(l.b.hidden);
        assert_eq!(l.b.saved.today.eye, 0);
    }
    #[test]
    fn looking_away_for_20_seconds_counts_by_itself() {
        let mut l = Life::at(12, 0);
        l.live(20 * 60, work());
        assert!(l.live(1, Seen { idle: 19, ..Default::default() }).is_empty());
        assert_eq!(l.live(1, Seen { idle: 20, ..Default::default() }), ["eye"]);
        assert_eq!(l.b.reason, "happy");
    }
    #[test]
    fn thirsty_after_an_hour_and_happy_after_a_glass() {
        let mut l = Life::at(12, 0);
        for _ in 0..4 { l.live(14 * 60, work()); l.b.screen = 0; }
        assert_eq!(l.b.reason, "happy");
        l.live(4 * 60, work());
        assert_eq!(l.b.reason, "thirsty");
        l.b.drink(&l.c);
        assert_eq!(l.b.reason, "happy");
    }
    #[test]
    fn waking_the_laptop_is_a_fresh_start() {
        let mut l = Life::at(9, 0);
        l.live(1000, work());
        l.c.now += 5 * 3600;
        l.b.tick(&l.c, &work());
        assert_eq!(l.b.reason, "happy");
        assert!(l.live(60, work()).is_empty());
    }
    #[test]
    fn away_means_nap_and_a_rest() {
        let mut l = Life::at(12, 0);
        l.live(1000, work());
        l.live(1, Seen { idle: 300, ..Default::default() });
        assert_eq!(l.b.reason, "away");
        assert_eq!(l.b.screen, 0);
    }
    #[test]
    fn bedtime_crosses_midnight() {
        for (h, m, want) in [(23, 29, false), (23, 30, true), (2, 0, true), (5, 59, true), (6, 0, false)] {
            let l = Life::at(h, m);
            assert_eq!(l.b.bedtime(&l.c), want, "{h}:{m}");
        }
    }
    #[test]
    fn focus_keeps_reminders_silent_then_pays_three() {
        let mut l = Life::at(12, 0);
        l.live(19 * 60, work());
        assert!(l.b.focus(&l.c));
        l.live(5 * 60, work());
        assert_eq!(l.b.reason, "happy", "no eye reminder during focus");
        assert_eq!(l.live(20 * 60, work()), ["focus"]);
        assert_eq!(l.b.saved.sparks, 3);
        l.b.focus(&l.c);
        assert!(!l.b.focus(&l.c), "pressing again stops it");
    }
    #[test]
    fn reels_still_count_during_focus_but_not_when_quiet() {
        let mut l = Life::at(12, 0);
        l.b.focus(&l.c);
        l.live(421, reels());
        assert_eq!(l.b.reason, "angry");
        l.b.hush(&l.c, 30);
        assert_eq!(l.b.reason, "happy");
        l.live(30 * 60, reels());
        assert_eq!(l.b.reason, "angry", "quiet time runs out");
    }
    #[test]
    fn quiet_until_tomorrow_ends_at_wake_up() {
        let mut l = Life::at(22, 0);
        l.b.hush(&l.c, 1440);
        assert_eq!(l.b.saved.quiet_until - l.c.now, 8 * 3600);
    }
    #[test]
    fn sparks_have_daily_limits() {
        let mut l = Life::at(12, 0);
        for _ in 0..40 { l.b.deed("water"); l.b.deed("eye"); l.b.deed("stretch"); l.b.deed("focus"); l.b.deed("escape"); }
        assert_eq!(l.b.saved.sparks, 8 + 12 + 6 + 24 + 6);
    }
    #[test]
    fn mashing_the_break_buttons_earns_nothing() {
        let mut l = Life::at(12, 0);
        for _ in 0..20 { l.b.eye_break(&l.c); l.b.stretch(&l.c); }
        assert_eq!(l.b.saved.sparks, 0);
    }
    #[test]
    fn midnight_saves_the_garden_and_starts_a_new_one() {
        let mut l = Life::at(23, 0);
        l.b.drink(&l.c);
        l.c.date = "2027-01-16".into();
        l.live(1, work());
        assert_eq!(l.b.saved.history.last().unwrap().water, 1);
        assert_eq!(l.b.saved.today.water, 0);
        assert_eq!(l.b.saved.sparks, 1, "sparks are kept");
    }
    #[test]
    fn habits_remember_their_time_until_midnight() {
        let mut l = Life::at(12, 0);
        l.live(60, work());
        l.b.drink(&l.c);
        assert_eq!(l.b.saved.today.events, [(l.b.last, "water".to_string())]);
        l.c.date = "2099-01-01".into();
        l.b.new_day(&l.c);
        assert!(l.b.saved.today.events.is_empty() && l.b.saved.history.last().unwrap().events.is_empty());
    }
    #[test]
    fn moved_flowers_stay_put_but_nonsense_does_not() {
        let mut l = Life::at(12, 0);
        let mut s = l.b.saved.settings.clone();
        s.garden.insert("water1".into(), (4.5, -3.0));
        s.garden.insert("eye1".into(), (f32::NAN, 0.0));
        s.garden.insert("eye2".into(), (900.0, 0.0));
        l.b.change(&l.c, s);
        assert_eq!(l.b.saved.settings.garden.into_iter().collect::<Vec<_>>(), [("water1".to_string(), (4.5, -3.0))]);
    }
    #[test]
    fn scrollu_comes_when_you_said_and_never_after_the_anger() {
        let mut l = Life::at(12, 0);
        let mut s = l.b.saved.settings.clone();
        (s.scrollu_min, s.angry_min) = (3, 7);
        l.b.change(&l.c, s.clone());
        l.live(2 * 60 + 50, reels());
        assert_eq!(l.b.reason, "sad");
        l.live(15, reels());
        assert_eq!(l.b.reason, "worried");
        s.scrollu_min = 50;
        l.b.change(&l.c, s);
        assert_eq!(l.b.saved.settings.scrollu_min, 7);
    }
    #[test]
    fn pets_stay_where_they_were_put() {
        let mut l = Life::at(12, 0);
        let still = |s: &Settings| !s.walk && !s.follow;
        assert!(still(&l.b.saved.settings), "they sit still until you ask them to move");
        assert!(still(&serde_json::from_str(r#"{"sticky":false,"tricks":true}"#).unwrap()), "also after an update");
        l.b.put("toffee", 0.31);
        l.b.put("rani", 7.0);
        l.b.put("dragon", 0.1);
        l.b.put("foxi", f32::NAN);
        // the main window sends all settings back; that must not move anybody
        let s = l.b.saved.settings.clone();
        l.b.change(&l.c, s);
        let again: Saved = serde_json::from_str(&serde_json::to_string(&l.b.saved).unwrap()).unwrap();
        assert_eq!(again.spots.into_iter().collect::<Vec<_>>(), [("rani".to_string(), 0.5), ("toffee".to_string(), 0.31)]);
    }
    #[test]
    fn any_colour_but_only_colours() {
        let mut l = Life::at(12, 0);
        let mut s = l.b.saved.settings.clone();
        (s.page, s.accent) = ("#dcf4ea".into(), "#13787f".into());
        l.b.change(&l.c, s.clone());
        assert_eq!((l.b.saved.settings.page.as_str(), l.b.saved.settings.accent.as_str()), ("#dcf4ea", "#13787f"));
        for bad in ["", "#fff", "#12345g", "#ééé", "red;}", "#DCF4EA0"] {
            (s.page, s.accent) = (bad.into(), bad.into());
            l.b.change(&l.c, s.clone());
            assert_eq!((l.b.saved.settings.page.as_str(), l.b.saved.settings.accent.as_str()), ("blush", "berry"), "{bad}");
        }
        // a file from an older version has no page yet
        let old: Settings = serde_json::from_str(r#"{"theme":"dark","accent":"plum"}"#).unwrap();
        assert_eq!((old.page.as_str(), old.accent.as_str()), ("blush", "plum"));
    }
    #[test]
    fn clothes_need_their_sparks() {
        let mut l = Life::at(12, 0);
        let mut s = l.b.saved.settings.clone();
        s.worn.insert("toffee".into(), 2);
        s.pets = vec!["dragon".into()];
        s.angry_min = 0;
        l.b.change(&l.c, s.clone());
        assert!(l.b.saved.settings.worn.is_empty());
        assert_eq!(l.b.saved.settings.pets, ["toffee"], "someone is always out");
        assert_eq!(l.b.saved.settings.angry_min, 2);
        l.b.saved.sparks = 50;
        l.b.change(&l.c, s);
        assert_eq!(l.b.saved.settings.worn["toffee"], 2);
    }
    #[test]
    fn a_damaged_file_is_kept_and_a_good_one_comes_back() {
        let dir = std::env::temp_dir().join(format!("minecraft_pets-test-{}", std::process::id()));
        let _ = fs::create_dir_all(&dir);
        let path = dir.join("minecraft_pets.json");
        let c = Life::at(12, 0).c;
        let mut b = Brain::load(path.clone(), &c);
        b.saved.sparks = 77;
        b.save();
        assert_eq!(Brain::load(path.clone(), &c).saved.sparks, 77);
        fs::write(&path, "{ half a fi").unwrap();
        assert_eq!(Brain::load(path.clone(), &c).saved.sparks, 0);
        assert!(path.with_extension("damaged.json").exists());
        let _ = fs::remove_dir_all(&dir);
    }
}
