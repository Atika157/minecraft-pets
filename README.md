# minecraft_pets

Five blocky pets who live on your taskbar and look after you: Toffee the cat, Rani the bee, Ladoo the panda, Foxi the fox and Malai the rabbit.

**[Download for Windows](https://github.com/Atika157/minecraft-pets/releases/latest)** (64-bit). Open the page, download the `setup.exe` file and run it. The installer is not signed, so Windows may show a warning: choose **More info**, then **Run anyway**.

- They remind you to drink water, rest your eyes, stretch and go to bed. One click answers them.
- When you scroll too long, Scrollu turns up. After 7 minutes the pets get angry. Close the site and they chase Scrollu away.
- Good habits earn sparks. Sparks open clothes and powers. Every glass and eye break grows a flower in the garden.
- They hide while anything is full screen.
- Make them bigger or smaller, and pick a light or dark theme, in Settings.
- Pat them, pick them up, throw them, or right-click for the menu. `Ctrl + Alt + D` logs a glass from anywhere.

Everything is saved in one file on your computer. minecraft_pets never goes online.

## Work on it

Needs Node, Rust and the Microsoft C++ build tools.

    npm install
    npm run dev      # run it
    npm test         # test the rules
    npm run build    # make the installer

The rules are in `src-tauri/src/brain.rs`. The pets are drawn in `ui/models.js`, what they say is in `ui/cast.js`, the taskbar is `ui/strip.js` and the main window is `ui/room.js`.

## Credits

Rani began as the bee from [Pip](https://github.com/AbdullahZafs/pip-pet) by Abdullah Zafar, used under the MIT licence. The full notice is in `ui/models.js`. Drawing uses three.js (MIT). The fonts are Nunito and Pixelify Sans (SIL Open Font License).

## Licence

minecraft_pets is open source under the [MIT licence](LICENSE). The bee, three.js and the fonts keep their own licences, listed above.
