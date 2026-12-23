# minecraft_pets

Five blocky pets who live on your taskbar and look after you: Toffee the cat, Rani the bee, Ladoo the panda, Foxi the fox and Malai the rabbit.

**[Download for Windows](https://github.com/Atika157/minecraft-pets/releases/latest)** (64-bit). Open the page, download the `setup.exe` file and run it. After that, updates are one click in Settings. The installer is not signed, so Windows may show a warning: choose **More info**, then **Run anyway**.

- They remind you to drink water, rest your eyes, stretch and go to bed. One click answers them.
- When you scroll too long, Scrollu the scroll monster turns up. After 7 minutes the pets get angry. Close the site and they chase Scrollu away. Scrollu has a page of its own, where you choose when it comes and which sites feed it.
- Good habits earn sparks. Sparks open clothes and powers. Every glass grows a sunflower, every eye break a hibiscus, every stretch a tulip and every focus block some lavender.
- The garden is yours to play in: water the flowers, drag them to a new spot, shake the blossom tree, make it rain, and call the pets over. It has day and night, and you can look back at past days.
- See your week at a glance, and quiet the reminders for a while when you need to.
- They hide while anything is full screen.
- Make them bigger or smaller, and pick a light or dark theme and one of four colours, in Settings.
- Pat them, pick them up, throw them, or right-click for the menu. `Ctrl + Alt + D` logs a glass from anywhere.

Everything is saved in one file on your computer. The app only goes online to look for updates on GitHub, and you can turn that off in Settings.

## Work on it

Needs Node, Rust and the Microsoft C++ build tools.

    npm install
    npm run dev      # run it
    npm test         # test the rules
    npm run build    # make the installer
    npm run release  # make a signed installer and latest.json for the updater (needs the private key)

The rules are in `src-tauri/src/brain.rs`. The pets are drawn in `ui/models.js`, what they say is in `ui/cast.js`, the taskbar is `ui/strip.js`, the main window is `ui/room.js` and the garden is `ui/garden.js`.

## Licence

minecraft_pets is open source under the [MIT licence](LICENSE). three.js (MIT) and the fonts, Cormorant Garamond, DM Sans and Nunito (SIL Open Font License), keep their own licences.
