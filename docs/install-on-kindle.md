# Install Kindle Desk on your Kindle

Kindle Desk runs on the Kindle as a **WAF** (web app), installed with **Illusion**.
Illusion has two parts: a `config.xml` file inside your app folder, and a small
installer script (a "scriptlet") that registers the app with the Kindle.

Source: [Illusion guide](https://github.com/penguins184/Penguins-Kindle-Wiki/blob/main/Illusion-Guide.md)

---

## 0. Before you start

- [ ] Your Kindle is **jailbroken** and supports **scriptlets**
  (see [Kindle Modding Wiki](https://kindlemodding.org/)).
- [ ] **Airplane mode is on.** Keep it on until step 6.
- [ ] The server runs on your computer (`cd server && npm start`).

## 1. Point the app at your server

Find your computer's IP address (Mac):

```bash
ipconfig getifaddr en0
```

In `kindle-app/config.js`, set:

```js
SERVER_URL: 'http://192.168.0.10:3000',   // your IP, not "localhost"
```

Check it on your phone first: open `http://<your-ip>:3000/kindle/`.
If the phone can't open it, the Kindle can't either (look at the macOS
firewall, and check that both devices use the same Wi-Fi).

## 2. Add `config.xml` to the app folder

1. Open the Illusion guide and copy its example `config.xml`.
2. Save it as `kindle-app/config.xml` (next to `index.html`).
3. Change **only the top part**:

| Field | Value |
| --- | --- |
| `widget id` | `com.viniciusmf03.kindledesk` |
| `version` | `1.0` |
| `<name xml:lang="en">` | `Kindle Desk` |
| `<description xml:lang="en">` | `E-ink desk display` |
| `<content src="...">` | `index.html` |

Leave the rest as it is. `internetRequired` must stay `yes`.

## 3. Make the installer script

1. Download `IllusionGeneric.sh` from the
   [Illusion page](https://kindlemodshelf-me.pages.dev/illusion.html).
2. Rename it to `kindle-app.sh`.
3. Change the five `MODIFY` fields:

| Field | Value |
| --- | --- |
| `# Name:` | `Kindle Desk` |
| `# Author:` | `Vinicius` |
| `SOURCE_DIR=` | `"/mnt/us/documents/kindle-app"` |
| `TARGET_DIR=` | `"/var/local/mesquite/kindle-app"` |
| `APP_ID=` | `"com.viniciusmf03.kindledesk"` (same as `widget id`) |

4. **Keep the screen awake.** Find the last line of the script, the one that
   starts with `nohup lipc-set-prop com.lab126.appmgrd start`. Just **above** it,
   add:

   ```sh
   # Kindle Desk: don't let the screensaver turn on
   lipc-set-prop com.lab126.powerd preventScreenSaver 1
   ```

   Now, every time you open Kindle Desk, the screensaver is turned off.

> The script must use Unix line endings (LF). Editors like VS Code show
> this in the bottom bar: it must say **LF**, not CRLF.

## 4. Copy to the Kindle

1. Connect the Kindle with a USB cable. It opens as a drive.
2. Copy into the `documents/` folder:

```
documents/
├── kindle-app.sh
├── kindle-desk-allow-sleep.sh     # from kindle-scripts/
└── kindle-app/
    ├── index.html
    ├── style.css
    ├── app.js
    ├── config.js
    └── config.xml
```

3. Eject the Kindle safely.

## 5. Install and open

1. Open the Kindle **Library**. You'll see **Kindle Desk** (the script).
2. Tap it. The script copies the app, registers it, and opens it.
3. Next time, tap it again to open the app.

## 6. Connect to Wi-Fi

The app needs Wi-Fi to reach your server, but a Kindle on Wi-Fi can update
itself and remove the jailbreak.

**Before you turn off airplane mode, block automatic updates** using the
Kindle Modding Wiki's guide for your model. Then connect to Wi-Fi.

---

## Update the app

1. Copy the new `kindle-app/` folder to `documents/`, replacing the old one.
2. Tap **Kindle Desk** in the library again, so the script copies the new files.
3. If you still see the old version, restart the Kindle.

## Close the app

Press the home button, or open another app or book.

## Let the Kindle sleep again

Tap **Kindle Desk - allow sleep** in the library. The setting should also
reset when the Kindle restarts. To keep the screen awake again, tap **Kindle Desk**.

> Keep the Kindle plugged in while it's on your desk. With the screensaver
> off, Wi-Fi and the app stay on, so the battery runs down much faster.

## Problems?

| On the screen | What to check |
| --- | --- |
| "Cannot reach the server" | Server running? Right IP in `config.js`? Same Wi-Fi? Mac firewall? |
| It worked, then stopped | Your computer's IP may have changed. Give it a fixed IP in the router settings. |
| The app doesn't show in the library | Are both the `.sh` file and the folder in `documents/`? Does your jailbreak support scriptlets? |
| Blank screen | `config.xml` is missing, or `<content src>` is not `index.html`. |
| Kindle still goes to sleep | Is the `preventScreenSaver 1` line above the last line of `kindle-app.sh`? After a restart, tap **Kindle Desk** again. |

## Next steps

- **Host the server online**, so your computer doesn't need to stay on.
