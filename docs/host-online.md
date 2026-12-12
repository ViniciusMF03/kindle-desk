# Host Kindle Desk online

With the server online, your computer doesn't need to stay on, and your phone
works from anywhere (not only on your home Wi-Fi).

| Part | Service | Why |
| --- | --- | --- |
| Server | [Render](https://render.com/docs/free), free web service | Runs Node.js from your GitHub repo, with HTTPS |
| Database | [Turso](https://turso.tech/pricing), free plan | Online SQLite. Render's free plan deletes local files on every restart, so the database can't live there. |

Both are free for a project this size. Check their pages for current limits.

---

## 1. Put the code on GitHub

Push this project to your repo, `ViniciusMF03/kindle-desk`.
`render.yaml` must be in the top folder.

## 2. Create the database (Turso)

1. Sign up at [turso.tech](https://turso.tech).
2. Create a database, for example `kindle-desk`.
3. Copy two values from the database page:
   - the **URL**, which starts with `libsql://`
   - an **auth token** (create one if needed)

The server creates the tables by itself the first time it starts.

## 3. Create the server (Render)

1. Sign up at [render.com](https://render.com) with your GitHub account.
2. Click **New → Blueprint**, and pick the `kindle-desk` repo.
   Render reads `render.yaml` and sets up the service.
3. When it asks, fill in:
   - `DATABASE_URL`: the Turso URL
   - `DATABASE_AUTH_TOKEN`: the Turso token
4. Wait for the deploy to finish. Your address looks like
   `https://kindle-desk.onrender.com` (Render shows the real one).

`ACCESS_TOKEN` is created for you. Find it in the service's
**Environment** tab. You'll need it in the next steps.

> Check that the time zone (`TZ`) in `render.yaml` is yours.

## 4. Connect the phone

1. Open `https://<your-address>/phone/` on your phone.
2. Open **Settings** and paste the `ACCESS_TOKEN`.
3. Add it to the home screen (Share → Add to Home Screen), so it works like an app.

## 5. Connect the Kindle

In `kindle-app/config.js`:

```js
SERVER_URL: 'https://<your-address>',
TOKEN: '<your ACCESS_TOKEN>',
```

Copy the `kindle-app/` folder to the Kindle again, and tap **Kindle Desk** in
the library (see [install-on-kindle.md](install-on-kindle.md)).

---

## Things to know

- **Sleep:** a free Render server goes to sleep after 15 minutes with no requests.
  While the Kindle is on, it asks every 5 minutes, so the server stays awake.
  If it is asleep, the first request takes about a minute. The app waits for it.
- **Free hours:** Render gives 750 free hours a month. One server running all
  month uses about 744, so it fits. Don't run a second free service.
- **HTTPS on old Kindles:** some old Kindle firmware doesn't trust newer HTTPS
  certificates. If the Kindle says "Cannot reach the server" but the phone
  works, this may be why. Try the address in the Kindle's own browser to check.
- **Keep the token secret.** Anyone with it can read and change your note.
  Don't commit `config.js` with a real token to a public repo.
  To change the token, edit it in Render, then update the phone and the Kindle.

## Run on your computer with the online database

```bash
cd server
DATABASE_URL=libsql://... DATABASE_AUTH_TOKEN=... npm start
```

Without these, the server uses a local file (`server/kindle-desk.db`).
