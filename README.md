# Debug your whole backend from one log stream

A small Neon app with a bug that crosses three services. An upload goes through Object Storage, a Function and Lakebase Postgres, and the reason it fails only shows up in the Postgres logs. Point a coding agent at the branch's logs and it finds the cause, tests a fix on a branch, and proves it.

![The demo clip: one upload, one log stream, one fix](clip/poster.png)

Open [`clip/index.html`](clip/index.html) in a browser for the 33-second walkthrough.

## The app

**Profiles** is a team directory. Drop a photo on someone's card and:

1. The `app` Function writes it to the `media` bucket under `uploads/<profile>/<id>.<ext>`.
2. The `process-avatar` trigger runs the `onupload` Function for every new object under `uploads/`.
3. `onupload` resizes the photo to 256x256, saves it under `avatars/`, and updates the profile row in Postgres.

Everything is declared in [`neon.ts`](neon.ts): one bucket, two Functions, one trigger.

![The Profiles app with an avatar stuck on processing](screenshots/app-processing.png)

## The bug

Uploads succeed, but avatars stay on **processing**.

- Migration [`002`](db/002_avatar_change_counter.sql) adds a trigger that counts a profile's `avatar_changed` events on every avatar update.
- `profile_events` holds 16M rows and has no index on `profile_id`, so the count is a full scan.
- `onupload` caps its database work at `statement_timeout = 500ms`, so Postgres cancels the update.
- The Function catches the error and logs `avatar update failed for profile <id>`. The reason is in the Postgres logs.

## Run it

You need Node.js 22 or later and a Neon account.

```bash
git clone https://github.com/carlotas19/backend-logs-demo.git
cd backend-logs-demo
npm install

# Create a project and link this folder to it
npx neon link --project-name backend-logs-demo --region-id aws-us-east-2

# Deploy the bucket, Functions and trigger, then pull the branch's env vars
npx neon deploy
npx neon env pull

# Create the tables and seed 16M events (takes a few minutes)
npm run setup

# Optional: sample photos in photos/
npm run photos
```

`npx neon deploy` prints the app's URL. Open it, drop a photo on a card, and watch it sit on **processing**.

## Ask an agent

Install the Neon agent skills and MCP server in your coding agent (`npx neon@latest skills -y`), then from this folder:

> Users say uploading a profile picture succeeds but their avatar never updates. Check the logs on the default branch and find out why. Test any fix on a branch before touching it.

The agent starts with one query across every service on the branch:

```bash
npx neon logs query --since 15m
```

| Service | What it says |
|---|---|
| Object Storage | `PUT uploads/ada/….png` 200 |
| Function `app` | `uploaded uploads/ada/….png (5535 bytes)` |
| Function `onupload` | `processing avatar …`, then `resized to 256x256 …` |
| Object Storage | `GET uploads/ada/….png`, `PUT avatars/ada/…-256.png` 200 |
| Function `onupload` | `ERROR avatar update failed for profile ada` |
| Lakebase Postgres | `sqlstate=[57014] … app=[onupload] ERROR: canceling statement due to statement timeout` |

The Postgres line names the error (`57014`, statement timeout) and the caller (`app=[onupload]`, from the pool's `application_name`). From there the agent reads the trigger on `profiles`, runs `EXPLAIN ANALYZE` on the count, and sees a sequential scan over 16M rows that takes far longer than 500 ms.

![The combined log timeline for the failing upload](screenshots/timeline-failing.png)

## The fix

Migration [`003`](db/003_index_profile_events.sql) adds an index on `profile_events (profile_id, kind)`. Test it on a branch first:

```bash
npx neon branches create --name fix-avatar-timeout
npx neon deploy --branch fix-avatar-timeout
psql "$(npx neon connection-string fix-avatar-timeout)" -f db/003_index_profile_events.sql
```

Triggers copied to a new branch start disabled, so turn on `process-avatar` for the branch with `npx neon triggers enable <trigger-id> --branch fix-avatar-timeout`. In our run, the avatar update went from about 860 ms to 19 ms, and the same upload ends with `avatar ready for profile ada`.

![The same upload on the fix branch](screenshots/timeline-fixed.png)

## Handy scripts

| Command | What it does |
|---|---|
| `npm run setup` | Creates the schema and seeds `profile_events` to 16M rows. Safe to rerun. |
| `npm run reset` | Puts the six profiles back to "no photo" for another take. |
| `npm run timeline -- --since 15m` | Renders the branch's logs as `timeline.html`, one color per service. Add `--branch <name>` for another branch. |
| `npm run photos` | Writes sample portraits to `photos/`. |

## Layout

```
neon.ts                  bucket, Functions and trigger
functions/app.ts         Profiles UI and API (Hono)
functions/onupload.ts    resize and save the avatar
functions/ui.ts          the page
lib/                     Postgres pool and S3 client
db/                      migrations, the fix, and a reset
scripts/                 setup, timeline and sample photos
clip/                    HTML walkthrough for the blog post
```
