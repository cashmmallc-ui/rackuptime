# RackUptime

QR equipment maintenance for commercial gyms. One workspace can run multiple locations, print scannable machine stickers, and take member reports from a phone with no login.

Brand: **RackUptime** · [rackuptime.com](https://rackuptime.com)

## Demo gyms

- **Ironhouse Athletics** — Denver
- **Summit Strength Club** — Boulder

Sample machines, open tickets, and preventive checklists are loaded on first run.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The staff dashboard has no sign-in gate so a prospect can click through the product immediately.

## What to demo

1. Switch gyms in the header, or add a new location.
2. Open **Equipment**, filter by zone or status, and use **Preview member scan page**.
3. Print **QR Stickers** and scan a code with a phone. The code points at this app’s live origin.
4. Submit a report with a photo. The ticket appears on **Work orders** and persists in SQLite.
5. Mark the ticket resolved. The machine returns to Operational when no other active tickets remain.
6. Complete a preventive checklist on **Preventive**.

Data lives in `data/rackuptime.db`. Uploaded photos live in `data/uploads`.
Set `DATA_DIR` to store the SQLite database and uploads somewhere else, such as a Render persistent disk.

## Deploy on Render

Use a Node Web Service on the free plan first.

- **Node version:** `22.24.0`
- **Build command:** `npm ci --include=dev && npm run build`
- **Start command:** `npm start`

The start script binds to `0.0.0.0` and listens on `PORT` (default `3000`).
`DATA_DIR` defaults to the local `data` folder, which is writable on Render free tier.
That filesystem is ephemeral, so attach a persistent disk later and point `DATA_DIR` at the mount path if you need data to survive deploys.
