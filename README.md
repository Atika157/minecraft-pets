# minecraft_pets

Five blocky pets who live on your taskbar (or above your Dock) and look after you: Toffee the cat, Rani the bee, Ladoo the panda, Foxi the fox and Malai the rabbit.

## Download

| | Installer | Works on |
|---|---|---|
| **Windows** | **[Download the .exe](https://github.com/Atika157/minecraft-pets/releases/download/v0.3.0/minecraft_pets_0.3.0_x64-setup.exe)** | 64-bit Windows 10 and 11 |
| **Mac** | **[Download the .dmg](https://github.com/Atika157/minecraft-pets/releases/download/v0.3.0/minecraft_pets_0.3.0_mac.dmg)** | MacBooks and other Macs, Apple chip or Intel, macOS 13 or newer |

After that, updates are one click in Settings. Every version is on the [releases page](https://github.com/Atika157/minecraft-pets/releases).

**On Windows:** open the file. The installer is not signed, so Windows may show a warning: choose **More info**, then **Run anyway**.

**On a Mac:**

1. Open the `.dmg` and drag minecraft_pets into Applications.
2. Open it from Applications. Apple has not checked this app, so your Mac will block it the first time. Close that message.
3. Go to **System Settings → Privacy & Security**, scroll down and choose **Open Anyway**.
4. To let Scrollu notice scrolling, open the **Scrollu** page in the app and choose **Allow**. Your Mac then asks for permission. It may ask again after an update.

- They remind you to drink water, rest your eyes, stretch and go to bed. One click answers them.
- They have something to say about nearly everything you do: the app you open, another video or song, coming back for the third time, too many tabs, the charger. They praise you while you study, cheer you on while you work, and leave you in peace during focus time. Open Instagram or anything else you scroll, and they roast you without a break until you close it (there is a switch for that too). Choose how much they say in Settings: sometimes, often or everything.
- Stroke them with the mouse, or double-click for a trick. They chat with each other and ask you to play.
- Drag a pet anywhere along the ground and it stays there, also after a restart. Put it down gently: a pet that is thrown gets angry and tells you so. Want them livelier? Choose **Walk around** or **Follow my mouse** in the right-click menu. Both are off at first, which saves memory and battery.
- Open a scroll site and the pets are sad at once. When you scroll too long, Scrollu the scroll monster turns up. After 7 minutes the pets get angry. Close the site and they chase Scrollu away. Scrollu has a page of its own, where you choose when it comes and which sites feed it.
- Good habits earn sparks. Sparks open clothes and powers. Every glass grows a sunflower, every eye break a hibiscus, every stretch a tulip and every focus block some lavender.
- The garden is yours to play in: water the flowers, drag them to a new spot, shake the blossom tree, make it rain, and call the pets over. It has day and night, and you can look back at past days.
- See your week at a glance, and quiet the reminders for a while when you need to.
- Pressed the wrong button? Undo takes back the last glass or stretch.
- They hide while anything is full screen.
- Make them bigger or smaller in Settings, and give the window your own colours: 20 ready-made themes, light and dark, or any background and button colour you mix yourself.
- Pat them, pick them up, throw them, or right-click for the menu. `Ctrl + Alt + D` (`Control + Option + D` on a Mac) logs a glass from anywhere.

To know what you opened, the app looks at the name of the app in front and the title of its window. They never see what you type or read. Titles are checked on your computer, then forgotten: they are never saved or sent, and private browser windows are skipped (except in Safari, which does not tell apps which windows are private). You can turn the comments off in Settings.

Everything is saved in one file on your computer. The app only goes online to look for updates on GitHub, and you can turn that off in Settings.

**How Scrollu knows.** On Windows the app reads the title of the window in front. On a Mac it asks Safari, Chrome, Edge, Brave, Arc, Opera or Vivaldi for the address and title of the open tab, so messages and business pages are not counted. Firefox and Zen only show a window title, which needs the Accessibility permission. Either way it is checked and forgotten: nothing is saved or sent.

## Work on it

Needs Node and Rust, plus the Microsoft C++ build tools on Windows or Xcode's command line tools on a Mac.

    npm install
    npm run dev      # run it
    npm test         # test the rules
    npm run build    # make the installer for this computer
    npm run build:mac  # on a Mac: one .dmg for Apple chips and Intel (first: rustup target add x86_64-apple-darwin)
    npm run release  # make a signed installer and latest.json for the updater (needs the private key)

The Mac app is built on GitHub by `.github/workflows/mac.yml`. Put its files in `src-tauri/target/mac` before `npm run release`, and they are signed and added to `latest.json` too.

The rules are in `src-tauri/src/brain.rs`, and what counts as studying or working is in `src-tauri/src/apps.rs`. What the computer can tell us is in `watch.rs`, and `mac.rs` for macOS. The pets are drawn in `ui/models.js`, what they say is in `ui/cast.js` and `ui/talk.js`, the taskbar is `ui/strip.js`, the main window is `ui/room.js` and the garden is `ui/garden.js`.

## Licence

minecraft_pets is open source under the [MIT licence](LICENSE). three.js (MIT) and the fonts, Cormorant Garamond, DM Sans and Nunito (SIL Open Font License), keep their own licences.

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
