# Structured Later

A demo redesign of Slack's **Later** feature. Slack's current Later dumps every saved
message into one flat queue; Structured Later adds lightweight, user-defined **tabs** so
saved messages can be organized into the parallel contexts people already think in —
"Bug Fixes", "Hiring", "Client Work" — without turning Slack into a task manager.

This demo is built as a working prototype rather than a production app.
The reasoning behind the design is written up in the in-app **About** page.

---

## Features

- **Contextual tabs** — organize saved messages into multiple parallel categories
- **A default "In Progress" tab** that behaves exactly like Slack's Later does today
- **Custom groups** — within a tab, create, rename, and delete collapsible groups that gather messages about the same problem, so related items stay together and your attention stays focused
- **Drag and drop** — move a message onto a tab, reorder it within a tab, or drag it in and out of groups
- **Tab management** — create, rename, and delete tabs (deleting a tab returns its messages to the default)
- **Reset** — restore the demo to its original seed state at any time

---

## Tech stack

| Layer    | Choice                                      |
| -------- | ------------------------------------------- |
| Frontend | React + Vite + TypeScript + Tailwind CSS    |
| Backend  | Node.js + Express                           |
| Data     | JSON file loaded into memory on startup     |
| Drag/drop| [@dnd-kit](https://dndkit.com/)             |

The repo is an npm-workspaces monorepo:

```
.
├── client/   # React + Vite frontend
├── server/   # Express API
└── data/     # seed.json — the demo's initial state
```

---

## Prerequisites

- **Node.js 18.11+** (the server's dev script uses `node --watch`)
- **npm 7+** (required for workspaces)

Check your versions with `node -v` and `npm -v`.

---

## Getting started

```bash
# 1. Clone the repo
git clone https://github.com/ethandon-further/slack-structured-later.git
cd slack-structured-later

# 2. Install all dependencies (installs both workspaces)
npm install

# 3. Start the client and server together
npm run dev
```

`npm run dev` runs both processes concurrently:

- **Client** → http://localhost:5173
- **Server** → http://localhost:3001

Open http://localhost:5173 and you're in. No database, no accounts, no extra config.

> **Note:** state lives in memory and resets when the server restarts — this is intentional
> demo behavior. Use the in-app **Reset** button to revert to the seed without restarting.

---

## Environment variables

Local development needs **no configuration** — Vite proxies `/api` to the server, and the
server defaults to sensible local values. The variables exist for deployment:

| Variable       | Used by | Purpose                                          | Local default              |
| -------------- | ------- | ------------------------------------------------ | -------------------------- |
| `VITE_API_URL` | client  | Base URL of the API (unset locally; the proxy handles routing) | _(unset)_  |
| `PORT`         | server  | Port the API listens on                          | `3001`                     |
| `CLIENT_URL`   | server  | Allowed CORS origin                              | `http://localhost:5173`    |

Example files are provided — copy them if you need to override defaults:

```bash
cp client/.env.local.example client/.env.local
cp server/.env.example server/.env
```

---

## Available scripts

Run from the repo root:

| Command           | Description                                  |
| ----------------- | -------------------------------------------- |
| `npm run dev`     | Run client and server concurrently           |

Per workspace (`-w client` / `-w server`):

| Command                     | Description                          |
| --------------------------- | ------------------------------------ |
| `npm run dev -w client`     | Vite dev server only                 |
| `npm run build -w client`   | Type-check and build the frontend    |
| `npm run preview -w client` | Preview the production build         |
| `npm run dev -w server`     | Express API only (with `--watch`)    |

---

## API reference

Base URL: `/api` (proxied to `http://localhost:3001` in development).

| Method | Endpoint                | Description                                      |
| ------ | ----------------------- | ------------------------------------------------ |
| GET    | `/api/tabs`             | List all tabs                                    |
| POST   | `/api/tabs`             | Create a tab                                     |
| PATCH  | `/api/tabs/:id`         | Rename a tab                                     |
| DELETE | `/api/tabs/:id`         | Delete a tab (reassigns its messages to default) |
| GET    | `/api/groups`           | List groups (supports `?tabId=` filter)          |
| POST   | `/api/groups`           | Create a group                                   |
| PATCH  | `/api/groups/:id`       | Rename a group or move it to another tab         |
| DELETE | `/api/groups/:id`       | Delete a group (ungroups its messages into the tab) |
| GET    | `/api/messages`         | List messages (supports `?tabId=` filter)        |
| PATCH  | `/api/messages/reorder` | Persist message/group ordering                   |
| PATCH  | `/api/messages/:id`     | Move a message to a different tab or group       |
| DELETE | `/api/messages/:id`     | Remove a message from Later                       |
| POST   | `/api/reseed`           | Reset all state to the original seed             |

---

## Data model

All state is loaded from [`data/seed.json`](data/seed.json) into memory on startup. A
message's `tabId` encodes its save status:

- **`null` / omitted** — unsaved; exists in history but not in Later
- **`"in-progress"`** — saved, but not yet organized into a custom tab
- **`"bug-fixes"`, etc.** — saved and filed into a user-defined tab

A message belongs to exactly one tab at a time. Groups are optional, user-created clusters
inside a tab — you create, rename, and delete them yourself; they are never generated
automatically. Beyond reducing clutter, they let you keep messages about the same problem
together so related items stay in view.

---

## Deployment

- **Frontend** — Vercel, auto-deploys on push to `main`. Set `VITE_API_URL` to the backend URL.
- **Backend** — Render (free tier Express server). Set `CLIENT_URL` to the Vercel URL for CORS.

Render's free tier spins down after inactivity, so the first request after an idle period
can take ~30s while it wakes up.

---

## Notes & limitations

This is a single-user demo, and a few things are intentionally out of scope:

- **No persistence** — state resets on server restart (in-memory JSON, no database)
- **No authentication** — single-user, no login
- **No messaging** — messages are seed data; you can't post new ones
- **No mobile layout** — desktop only

See the in-app **About** page for the product reasoning, the alternatives considered, and
what was deliberately left out.
