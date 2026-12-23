# Roast & Rescue

Roast & Rescue audits public GitHub portfolios against a 100-point rubric. It explains the score, offers practical improvements, and can compare two profiles side by side.

---

## ✨ Key Features

- Audit a public username or start with a built-in demo. Choose Gentle, Medium or Spicy feedback without changing the score.
- Get a recruiter-style summary, repository feedback, a rescue checklist and ready-to-copy README templates. These are generated from rules and templates, not an AI service or a real hiring decision.
- Track scores, notes and tags in the Database Vault. Export scans as JSON or CSV. Progress and history stay in the current browser, and are not shared across devices.
- Share a link that reruns a public audit. It does not share your notes or a frozen report.

## Run locally

Use Node.js 20.19+ (20.x) or 22.12+, and npm.

```bash
git clone https://github.com/ionisingTuna/Roast-and-Rescue.git
cd Roast-and-Rescue
npm ci
npm run dev
```

Open `http://localhost:3000`. No database, login or paid API is needed. The local profile only labels this browser session and does not authenticate with GitHub or any other service.

```bash
npm test         # Scoring, templates, palette checks and reliability regressions
npm run lint     # TypeScript checks
npm run build    # Static site output in dist/
```

## What the score measures

Profile basics (15), profile README (10), project quality (25), project documentation (20), activity (15), finish rate and focus (10), and community signals (5). Live scans use up to 100 recently pushed public repositories, inspect README/paths and up to ten commits for each of the top six, and use a sample of up to 30 public activity events. Repository path warnings are hints, not a secret scan; large repository trees may be incomplete. Demo results use bundled fixtures.

Live scans use the GitHub API and are subject to its rate limits. An optional unscoped token for public data is used only in the current tab and cleared on reload. Do not supply a token with write permissions.

## Upgrading from a cloud-backed build

The app no longer connects to Firestore or Supabase. Existing records already in this browser remain available; cloud data is not fetched, deleted or migrated. Owners of a previous installation should review its deployed database policies separately. This repository change does not modify any hosted database.
