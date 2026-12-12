# Kindle Desk

Turn an old Kindle into a full-screen e-ink productivity display. Write a note or a to-do list on your phone, and it shows up on the Kindle on your desk, with no browser bar. You get a clean screen that you can tap.

> Status: planning / in development

---

## Why

Old Kindles usually end up in a drawer. Their e-ink screens, though, are easy to read from across a room, they only use power when the picture changes, and they don't send notifications. That makes them a good fit for a focused, always-visible desk display.

## Features

### Version 1 ✅
- **Today's note**: written on the phone and shown in large text on the Kindle
- **Date and clock** at the top of the screen
- **Word of the day**: an English word with its meaning and an example sentence
- **Tap to check off** tasks on the Kindle's touch screen

### Roadmap
- [ ] Top 3 priorities for the day
- [ ] Week view
- [ ] Countdown to deadlines (exams, goals)
- [ ] Monthly habit tracker
- [ ] Flashcards (question, then tap to see the answer)
- [ ] Pomodoro study timer
- [ ] Concept of the day (Feynman method)
- [ ] Weather and quote of the day
- [ ] Rotating screens

## How it works

```
┌──────────────┐        ┌──────────────┐        ┌──────────────────┐
│    Phone     │  save  │    Server    │ fetch  │   Kindle app     │
│  edit page   │ ─────► │  API + data  │ ◄───── │  full-screen UI  │
│ (write note) │        │              │ ─────► │  (tap to check)  │
└──────────────┘        └──────────────┘        └──────────────────┘
```

1. **Phone**: a simple, mobile-friendly page for writing the note and managing tasks.
2. **Server**: a small API that stores the note, tasks, and study content.
3. **Kindle app**: an HTML/CSS/JavaScript app that runs full screen as a native Kindle app (a WAF, built with [Illusion](https://kindlemodshelf-me.pages.dev/illusion.html)). It fetches data from the server and sends back taps, such as checking off a task.

## Tech stack

| Part | Technology |
| --- | --- |
| Kindle app | HTML, CSS, JavaScript (ES5), Illusion / Mesquite WAF |
| Server / API | Node.js + Express |
| Database | SQLite locally, Turso (online SQLite) when hosted, via libSQL |
| Phone page | HTML, CSS, JavaScript (responsive) |
| Hosting | Render (free web service) + Turso (free database) |

## Requirements

- A Kindle with a touch screen that can be jailbroken
- A computer to copy files to the Kindle over USB
- Wi-Fi
- Node.js 20 or newer, for running the server

### Check if your Kindle can be jailbroken

1. On the Kindle, go to **Settings → Device Options → Device Info**.
2. Note the **model** and **firmware version**.
3. Find the right jailbreak method on the [Kindle Modding Wiki](https://kindlemodding.org/).
4. **Turn on airplane mode first**, so the Kindle doesn't update itself and close the jailbreak.

> The jailbreak can be undone (turn automatic updates back on, then factory reset). Once the Kindle updates to the latest firmware, though, it may not be possible to jailbreak it again.

## Project structure

```
kindle-desk/
├── server/          # API and database
│   ├── server.js    # Express routes
│   ├── db.js        # SQLite storage
│   └── words.js     # Word of the day list
├── phone/           # Mobile edit page
├── kindle-app/      # Full-screen Kindle app (HTML/CSS/ES5 JS)
│   ├── index.html
│   ├── style.css
│   ├── config.js    # Server address and token
│   └── app.js
├── kindle-scripts/  # Extra Kindle scriptlets (allow sleep)
├── docs/            # Install and hosting guides
├── render.yaml      # Render deploy settings
└── README.md
```

## Getting started

```bash
git clone https://github.com/ViniciusMF03/kindle-desk.git
cd kindle-desk/server
npm install
npm start
```

Then open:
- **Phone page**: `http://<your-computer-ip>:3000/phone/` (phone and computer on the same Wi-Fi)
- **Kindle preview** in a normal browser: `http://localhost:3000/kindle/`

To find your computer's IP on a Mac: `ipconfig getifaddr en0`.

### Protect your data (optional on your computer)

Start the server with a token, so only you can read and change the note and tasks:

```bash
ACCESS_TOKEN=choose-a-secret npm start
```

Put the same token in the phone page (**Settings**) and in `kindle-app/config.js`.

### Host it online

See **[docs/host-online.md](docs/host-online.md)** (Render + Turso, both free).

### Put the app on the Kindle

See **[docs/install-on-kindle.md](docs/install-on-kindle.md)** for the step-by-step guide.

## API

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/today` | Note, tasks, and word of the day in one response |
| GET / PUT | `/api/note` | Read or save the note (`{ "text": "..." }`) |
| GET / POST | `/api/tasks` | List tasks, or add one (`{ "text": "..." }`) |
| PATCH | `/api/tasks/:id` | Change `text` or `done` |
| POST | `/api/tasks/:id/toggle` | Check or uncheck a task (used by the Kindle) |
| DELETE | `/api/tasks/:id` | Delete a task |
| POST | `/api/tasks/clear-done` | Delete all finished tasks |

## Design principles for e-ink

- Black and white only, high contrast
- Large text and large tap targets
- No animations (e-ink redraws slowly)
- Few screen refreshes, to save battery and avoid flashing

## Limitations

- E-ink responds slowly to taps; each one takes a moment to redraw.
- The Kindle's web engine is old, so modern JavaScript frameworks (such as React) are not used in the Kindle app.
- Jailbreaking probably voids the Kindle's warranty.

## What I'm learning

- Building a full-stack app (front end, back end, database)
- Designing REST APIs
- Building interfaces for limited devices (e-ink, old browser engines)
- Working with embedded Linux devices

## Author

**Vinícius Macedo Ferrer**
GitHub: [@ViniciusMF03](https://github.com/ViniciusMF03)

## License

MIT
