# Publishing Mint Radar

> This guide is for the project owner (Prilianty). **Do not push from the build
> environment** — there are no GitHub credentials there. Run these steps from your
> own machine / account.

## 1. Push to GitHub

Create a **public** repository named `mint-radar-agent-id` under the
[prilianty](https://github.com/prilianty) account (do not initialize it with a
README, .gitignore, or license — this project already has its own).

From the project folder:

```bash
git init
git add .
git commit -m "Mint Radar — Agent ID: free-mint dashboard for GHW Open Source Week"
git branch -M main
git remote add origin https://github.com/prilianty/mint-radar-agent-id.git
git push -u origin main
```

## 2. Enable GitHub Pages

1. On GitHub, open the repo → **Settings** → **Pages**.
2. Under "Build and deployment", set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/(root)**, then **Save**.
4. Wait a minute — the site goes live at
   **https://prilianty.github.io/mint-radar-agent-id/**

Verify the live page loads and that search/filters work before submitting.

## 3. Submit to Global Hack Week (MLH)

Projects for Global Hack Week are submitted through the **MLH dashboard** —
**not** Devpost:

1. Open **https://ghw.mlh.io/challenges** (log in as Prilianty if asked).
2. Open the project submission form for **Global Hack Week: Open Source Week**.
3. Fill in:
   - **Project URL** (required — the only link field): the public GitHub repo URL
     `https://github.com/prilianty/mint-radar-agent-id` **or** the live demo URL
     `https://prilianty.github.io/mint-radar-agent-id/` (the live demo is the
     better choice once Pages is up).
   - **Description** (markdown): a short description — the "Features" and "Data"
     sections of [README.md](README.md) are a good base.
   - **Technologies Used**: `HTML, CSS, JavaScript, JSON`.
   - **Upload Screenshots**: take 2–3 screenshots of the live site (homepage
     with the mint grid, a filtered view, and one open detail modal).
4. **No demo video is required** — the form has no video field.
5. Individual submission is allowed (no team needed).

**Deadline:** no explicit submission deadline is published for this event; the
event itself runs 4–10 Dec 2026, so aim to have everything submitted **before
10 Dec 2026**.

## 4. After submitting

- Keep the repo public — judges open the Project URL to review it.
- If the mint list changes, update `data/mints.json` and push again; GitHub
  Pages redeploys automatically.
