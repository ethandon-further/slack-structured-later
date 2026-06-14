# Structured Later — Claude Context

## What We're Building

A demo redesign of Slack's "Later" feature that introduces user-defined tabs for organizing saved messages. The current Slack experience dumps all saved messages into a single flat queue. This redesign lets users create contextual tabs (e.g. "Bug Fixes", "Hiring", "Client Work") and organize messages across them.

This is a **demo submission**, not a production app. The goal is to communicate the concept clearly to a reviewer.

## Tech Stack

- **Frontend:** React + Vite + TypeScript + Tailwind CSS
- **Backend:** Node.js + Express
- **Data:** JSON file loaded into memory on server startup — no database
- **Drag and Drop:** @dnd-kit
- **Monorepo structure:** `/client`, `/server`, `/data`

## Running Locally

```bash
npm run dev
```

Runs both client and server concurrently from the root. No manual configuration required.

## Data Model

State lives in `/data/seed.json` and is loaded into memory on server startup. All API reads and writes operate against this in-memory object. State resets on server restart, which is intentional demo behavior.

```json
{
  "tabs": [
    { "id": "later", "label": "Later", "isDefault": true },
    { "id": "bug-fixes", "label": "Bug Fixes", "isDefault": false }
  ],
  "messages": [
    {
      "id": "msg_1",
      "tabId": "bug-fixes",
      "sender": "Sarah Chen",
      "initials": "SC",
      "channel": "engineering",
      "preview": "Can you take a look at the auth bug before Friday?",
      "timestamp": "Today at 10:23 AM",
      "threadCount": 3
    }
  ]
}
```

Messages reference their tab via `tabId`. That is the only relationship in the data model — everything else is flat.

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tabs` | List all tabs |
| POST | `/api/tabs` | Create a tab |
| PATCH | `/api/tabs/:id` | Rename a tab |
| DELETE | `/api/tabs/:id` | Delete a tab (reassigns messages to default) |
| GET | `/api/messages` | List messages — supports `?tabId=` and `?q=` filters |
| PATCH | `/api/messages/:id` | Move message to a different tab |
| DELETE | `/api/messages/:id` | Remove message from Later |

## Deployment

- **Frontend:** Vercel — auto-deploys on push to `main`
- **Backend:** Render — free tier Express server
- **Environment variables:**
  - Client: `VITE_API_URL` → Render URL in production, `localhost` in development
  - Server: `CLIENT_URL` → Vercel URL (used for CORS)
- Local dev uses `.env.local`, production uses platform env var dashboards

Render's free tier spins down after inactivity — first load after idle can take ~30s. This is noted in the README.

## Key Decisions Already Made

- **No database.** In-memory state from a JSON file is sufficient for a demo. Mutations persist for the session and reset on restart.
- **No auth.** Single-user demo, no login needed.
- **No chat functionality.** Messages are seed data only — users cannot add new messages.
- **Drag and drop is implemented.** It is a core interaction from the spec and worth the extra effort over a menu-only approach.
- **Deployment before polish.** Deploy once the app is feature-complete so infrastructure issues surface before the final day.

## Implementation Order

1. Project Setup
2. Seed Data
3. Read API
4. Tab Navigation
5. Message Cards
6. Mutation API
7. Tab Management
8. Move Message
9. Remove from Later
10. Drag and Drop
11. Search
12. Deployment
13. Slack Visual Design
14. Empty States
15. Channel Grouping
16. Transitions

## Non-Goals

- No deadlines, assignments, or task management features
- No AI-assisted grouping or classification
- No shared tabs across workspace members
- No mobile layout
- No persistent storage across server restarts
