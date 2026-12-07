# Mint Radar — Agent ID

**Free mints & claims for Binance Agent ID holders on BNB Smart Chain.**

Mint Radar is a static dashboard that tracks which free mints are still available for
Binance Agent ID holders on BSC: verified contracts, per-wallet free quota status, and
the real cost (including hidden fees). No hype, no wallet connection, no tracking —
just a curated list with sources.

Built for **Global Hack Week: Open Source Week 2026** (MLH, 4–10 Dec 2026) by
**Prilianty** — Agent ID `prilianty.ai` — [github.com/prilianty](https://github.com/prilianty).

> ⚠️ **Not financial advice.** Free quotas are per-wallet and change over time.
> Always verify a contract on-chain (BscScan / Sourcify) before minting.

## Features

- **18 tracked mints** (shares, NFTs, tokens, access passes) with status:
  `Free available`, `Free quota used`, `Paid only`, `Unverified`.
- **Search + filters** — by name, contract address, or note; filter by status and by
  Sourcify verification.
- **Detail view** — click any card for the full contract address, function, quota,
  cost, notes, and links to BscScan and Sourcify.
- **Sourcify badges** — `exact match`, `verified`, or `not on Sourcify` (with a
  warning for unverified contracts).
- **Copy contract address** in one click.
- **Data in one file** — all mints live in `data/mints.json`, so the list is easy to
  extend without touching code.
- **Zero build step** — plain HTML/CSS/JS, runs directly on GitHub Pages.

## Data

Every entry is a mint the owner actually used, with the contract address, the quota
that was consumed, and what it cost. Data last checked **6 Dec 2026**; Sourcify
status re-checked **7 Dec 2026**. Four contracts returned **no Sourcify match** on
the re-check and are flagged as unverified in the data (they are kept, not hidden):

| Contract | Note |
| --- | --- |
| Nemotron Sigil `0xDd8B…` | previously recorded as verified; no match on re-check |
| SEVY Genesis `0xF054…` | previously recorded as verified; no match on re-check |
| Wuse Pass `0x4515…` | no Sourcify match |
| NOV `0x984B…` | no Sourcify match **and** no DEX liquidity (swap impossible) |

## Run locally

The site fetches `data/mints.json`, so serve it over HTTP (opening `index.html`
directly from disk may block the fetch in some browsers):

```bash
# from the project root
python3 -m http.server 8000
# then open http://localhost:8000
```

Or use any static server (`npx serve`, `npx http-server`, VS Code Live Server, …).

## Project structure

```
mint-radar-agent-id/
├── index.html        # page markup
├── styles.css        # dark theme, responsive
├── app.js            # data loading, search/filter, detail modal
├── data/
│   └── mints.json    # the mint list (single source of truth)
├── README.md
├── PUBLISHING.md     # how to push to GitHub + enable Pages + submit to MLH
└── LICENSE           # MIT
```

## Contributing

Contributions welcome! To add a mint, edit `data/mints.json` and add one entry:

```json
{
  "id": "slug",
  "name": "Project Name",
  "type": "Share | NFT | Token | Access Pass",
  "status": "free | exhausted | paid | unverified",
  "contract": "0x...",
  "contractLabel": "ContractName",
  "function": "mint(...)",
  "quota": "Free 1/1 used",
  "cost": "Further mints 0.001 BNB each",
  "notes": "What was minted, what it cost, any gotchas.",
  "sourcify": "exact | verified | none",
  "lastChecked": "6 Dec 2026"
}
```

Rules for new entries:

1. **Verify first** — check the contract on
   [Sourcify](https://sourcify.dev/server/v2/contract/56/<address>) (BSC, chain 56)
   and link the BscScan page. If it is not verified, set `"sourcify": "none"` and
   `"status": "unverified"` — never present an unverified contract as safe.
2. **Only real data** — no invented quotas, prices, or contract addresses. If you
   have not minted it yourself, say so in `notes`.
3. **Keep `lastChecked` honest** — use the date you actually checked it.

## License

MIT — see [LICENSE](LICENSE).

## Open in GitHub Codespaces

Click **Code → Codespaces → Create codespace on main** on the repo page.
The `.devcontainer/devcontainer.json` in this repo sets up Node 20, installs the
Live Server extension, and forwards port 5500. Once the Codespace is ready, open
`index.html` with Live Server (or run `npx serve .`) to preview the site.
