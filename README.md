<div align="center">

<a href="https://version-history.spotify.robyrew.com"><img src="web/public/favicon.svg" width="72" height="72" alt=""></a>

# Spotify Versions

**Every official Spotify build, in one place.**

Spotify's own installers for Windows, macOS, Linux and the Microsoft Store, kept build by build,<br>
each with its SHA-256 and whether its signature was checked.

### [Open the website →](https://version-history.spotify.robyrew.com)

[All versions](https://version-history.spotify.robyrew.com/versions) &nbsp;·&nbsp; [Mobile](https://version-history.spotify.robyrew.com/mobile) &nbsp;·&nbsp; [Probes](https://version-history.spotify.robyrew.com/probes) &nbsp;·&nbsp; [API](https://version-history.spotify.robyrew.com/api) &nbsp;·&nbsp; [About](https://version-history.spotify.robyrew.com/about)

[![Releases](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fversion-history.spotify.robyrew.com%2Fapi%2Fv2%2Freleases%3Flimit%3D1&query=%24.total&label=releases&color=2563eb&cacheSeconds=21600)](https://version-history.spotify.robyrew.com/versions) [![Windows](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fversion-history.spotify.robyrew.com%2Fapi%2Fv2%2Flatest%2Fwindows%2Fx64&query=%24.version&label=Windows&color=0078d4&cacheSeconds=21600)](https://version-history.spotify.robyrew.com/versions?platform=windows) [![macOS](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fversion-history.spotify.robyrew.com%2Fapi%2Fv2%2Flatest%2Fmacos%2Farm64&query=%24.version&label=macOS&color=555555&cacheSeconds=21600)](https://version-history.spotify.robyrew.com/versions?platform=macos) [![Linux](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fversion-history.spotify.robyrew.com%2Fapi%2Fv2%2Flatest%2Flinux%2Fx64&query=%24.version&label=Linux&color=e95420&cacheSeconds=21600)](https://version-history.spotify.robyrew.com/versions?platform=linux) [![Microsoft Store](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fversion-history.spotify.robyrew.com%2Fapi%2Fv2%2Flatest%2Fwindows-store%2Fx64&query=%24.version&label=Microsoft%20Store&color=107c10&cacheSeconds=21600)](https://version-history.spotify.robyrew.com/versions?platform=windows-store)

[![Release watcher](https://github.com/RobyRew/spotify-versions-history/actions/workflows/watch-spotify.yml/badge.svg)](https://github.com/RobyRew/spotify-versions-history/actions/workflows/watch-spotify.yml) [![Verify current builds](https://github.com/RobyRew/spotify-versions-history/actions/workflows/verify.yml/badge.svg)](https://github.com/RobyRew/spotify-versions-history/actions/workflows/verify.yml) [![Tests](https://github.com/RobyRew/spotify-versions-history/actions/workflows/ci.yml/badge.svg)](https://github.com/RobyRew/spotify-versions-history/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)

</div>

<br>

<a href="https://version-history.spotify.robyrew.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp">
    <img src="docs/images/home-light.webp" alt="The home page: a download button for your system, then the newest build for each platform with its signature status">
  </picture>
</a>

## What you get

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://version-history.spotify.robyrew.com/versions"><picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/versions-dark.webp">
        <img src="docs/images/versions-light.webp" alt="The versions list, sorted by most liked">
      </picture></a>
      <h3>Every release</h3>
      Nearly 400 desktop releases back to 1.1.59.710. Sort by newest, most liked, most discussed,
      most downloaded or recently active, over a day, a week, a month or all time. Filter by platform,
      architecture, signed builds, live links or builds with comments, or search by version or build hash.
    </td>
    <td width="50%" valign="top">
      <a href="https://version-history.spotify.robyrew.com/v/desktop/1.3.10.2586"><picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/release-dark.webp">
        <img src="docs/images/release-light.webp" alt="A release page with its files, hashes and signature checks">
      </picture></a>
      <h3>Every file of a build</h3>
      One page per release: each file's size, SHA-256 and signature check, every place it can be
      downloaded from (Spotify first, then the archive's own copy, then the mirror), the commands to
      check it yourself, and likes, reactions and comments.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://version-history.spotify.robyrew.com/probes"><picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/probes-dark.webp">
        <img src="docs/images/probes-light.webp" alt="The probes page: one card per platform">
      </picture></a>
      <h3>Probes, in the open</h3>
      One card per platform: what each probe watches, when it last ran, how the current builds'
      signature checks came out and whether the download links still answer.
    </td>
    <td width="50%" valign="top" align="center">
      <a href="https://version-history.spotify.robyrew.com"><picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/phone-dark.webp">
        <img src="docs/images/phone-light.webp" width="260" alt="The home page on a phone">
      </picture></a>
      <h3 align="left">Made for any screen</h3>
      <p align="left">The download button picks your system from the browser's client hints. Sign in
      with a RobyRew ID to like, react and comment; moderators review reported comments.</p>
    </td>
  </tr>
</table>

## Platforms

| | Platform | Architectures | Files | Comes from | Checked against |
|:-:|---|---|---|---|---|
| 🪟 | **Windows** | x64 · arm64 · x86 | installer `.exe` | Spotify's permanent URLs on `download.scdn.co`, the [LoadSpot table](https://github.com/LoaderSpot/table) | Authenticode signer *Spotify AB*, chained to the pinned DigiCert root, with an RFC 3161 timestamp |
| 🛍️ | **Microsoft Store** | x64 · arm64 · x86 | `.appx` package | Microsoft's catalog and Windows Update delivery (FE3), no account | the package signature's digests, every block against the block map, publisher, chain to the pinned Microsoft root |
| 🍎 | **macOS** | arm64 · x64 | disk image `.dmg`, update archive `.tbz` | `download.scdn.co`, the LoadSpot table | `codesign`, `spctl` and the stapled notarization ticket, Team ID `2FNC3A47ZF` |
| 🐧 | **Linux** | x64 | `.deb`, `.snap` | Spotify's apt repository, the Snap Store | the apt index's OpenPGP signature by Spotify's pinned key; snap assertions up to Canonical's root key |
| 📱 | **iPhone & iPad** | — | version record | the App Store listing | — Apple ties each IPA to a device, so there is no file to keep |
| 🤖 | **Android** | — | update record | the Google Play listing | — Play publishes no version for Spotify; the date is Play's, the version is the one reviewers report |

Every check, the pinned identities and how to repeat each one by hand are in
[docs/VERIFICATION.md](docs/VERIFICATION.md).

## How it works

```mermaid
flowchart LR
  subgraph up["Spotify and the stores"]
    scdn["download.scdn.co<br/>permanent installers"]
    store["Microsoft Store<br/>catalog + FE3"]
    linux["apt repository<br/>Snap Store"]
    mobile["App Store<br/>Google Play"]
    loadspot["LoadSpot table<br/>(community mirror)"]
  end

  subgraph actions["GitHub Actions"]
    watch["Release watcher<br/>every 30 min"]
    refresh["Catalog refresh<br/>every 6 h"]
    verify["Verify current builds<br/>daily · Linux, macOS, Windows"]
    health["Link health<br/>every 6 h"]
  end

  data[("site/data/*.json<br/>committed to git")]
  r2[("Cloudflare R2<br/>signed copies")]
  pages["GitHub Pages<br/>v1 JSON feeds"]
  web["version-history.spotify.robyrew.com<br/>website + API v2"]

  scdn --> watch --> data
  loadspot --> refresh
  linux --> refresh
  store --> refresh
  mobile --> refresh --> data
  scdn & store & linux --> verify
  verify -- "copies record" --> data
  verify -- "signed builds" --> r2
  verify -- "report" --> pages
  health -- "report" --> pages
  data --> pages
  data --> web
  pages -- "health + verification" --> web
  r2 -- "files Worker" --> web
```

- **The release watcher** asks Spotify's permanent installer URLs for their `ETag` every 30 minutes.
  A new one means a new build: it is downloaded with `If-Match`, and its version, SHA-256 and SHA-1
  are read from the file itself.
- **The catalog refresh** merges the LoadSpot table, its archived predecessor and Spotify's apt
  index, and reads the App Store, Microsoft Store and Google Play listings. A refresh that comes back
  incomplete keeps the last snapshot.
- **The verify run** downloads every current build on Linux, macOS and Windows runners and checks
  its signature with the platform's own tools and, where one exists, a second implementation. Builds that pass
  at the signed level on every host are copied to R2 under their SHA-256, never overwritten, and
  kept under a 9 GB cap so the bucket stays inside Cloudflare's free tier.
- **Link health** asks every recorded download link whether it still answers, so the site offers
  only live links.

Why older official links answer 403 and mirrors exist at all is explained in
[docs/SPOTIFY_DOWNLOADS.md](docs/SPOTIFY_DOWNLOADS.md).

## Use the data

Everything on the website is also JSON. No key, no sign-in.

```bash
# The newest Windows x64 build, its SHA-256 and the best live link
curl -s https://version-history.spotify.robyrew.com/api/v2/latest/windows/x64 \
  | jq '{version, sha256: .artifact.sha256, url: .artifact.download.url}'
```

| Endpoint | Returns |
|---|---|
| [`/api/v2/latest`](https://version-history.spotify.robyrew.com/api/v2/latest) | the newest build for every platform and architecture, with its best live download |
| `/api/v2/latest/{platform}/{arch}` | one of them, e.g. [`windows/x64`](https://version-history.spotify.robyrew.com/api/v2/latest/windows/x64) |
| [`/api/v2/releases`](https://version-history.spotify.robyrew.com/api/v2/releases) | every release, with the same filters and sorts as the versions page |
| `/api/v2/releases/{product}/{version}` | one release: files, hashes, links and checks, e.g. [`desktop/1.3.10.2586`](https://version-history.spotify.robyrew.com/api/v2/releases/desktop/1.3.10.2586) |
| [`/api/v2/verification`](https://version-history.spotify.robyrew.com/api/v2/verification) | the latest verification report |
| [`/api/v2/health`](https://version-history.spotify.robyrew.com/api/v2/health) | link health per download source |
| `/dl/{file id}` | a permanent link that redirects to the best live copy of one file |

The full reference is on the [API page](https://version-history.spotify.robyrew.com/api).

The v1 feeds stay on GitHub Pages at the same paths, for the apps that already read them:

| Feed | Contents | Read by |
|---|---|---|
| [`api/v1/catalog.json`](https://robyrew.github.io/spotify-versions-history/api/v1/catalog.json) | every desktop build: platforms, architectures, download origins, hashes | Make It Play |
| [`api/v1/windows-x64.json`](https://robyrew.github.io/spotify-versions-history/api/v1/windows-x64.json) | compact Windows x64 list: mirror link, Spotify's link, `etag`, `sha256` | BlockTheSpot Installer |

## Repository

```text
.
├── lib/       shared code: ledger schema, v1 feeds, the site's view model and rules
├── sensors/   what Actions runs: detectors, signature checks, link health, R2 copies
├── ledger/    release schema and pinned trust anchors (roots, apt key, snap root)
├── web/       the website: Astro server output, JSON API, Docker image
├── worker/    the Cloudflare Worker that serves the R2 copies
├── site/      GitHub Pages (v1 feeds, landing page), release watcher, site/data/
├── bot/       the /spotify module of robyrew-bot
├── scripts/   ledger tools and fixture recording
├── test/      vitest suites; recorded responses live in testdata/
└── docs/      where Spotify's files come from, how they are checked, decisions
```

`site/data/*.json` is the archive's data today: the release watcher, the catalog refresh and the
verify run commit to it, and the website reads it from GitHub while it runs, so a data commit needs
no redeploy.

## Run it locally

Node 26 or later.

```bash
npm ci            # the ledger, sensors and tests at the repository root
npm run check     # TypeScript 7
npm test          # vitest: parsers, signature checks, feeds, the site's rules
```

The website, with sign-in against a local fake Logto and six seeded people:

```bash
npm ci --prefix web
npm run dev:local --prefix web
```

More in [web/README.md](web/README.md): every route, every environment variable and how production
runs.

## Workflows

| Workflow | When | What it does |
|---|---|---|
| [Release watcher](.github/workflows/watch-spotify.yml) | every 30 min | checks Spotify's permanent URLs and records new builds with their hashes |
| [Version catalog](.github/workflows/pages.yml) | every 6 h | refreshes the catalog and the store listings, then publishes the feeds to GitHub Pages |
| [Verify current builds](.github/workflows/verify.yml) | daily | downloads and checks every current build on three operating systems, keeps signed copies in R2 |
| [Link health](.github/workflows/health.yml) | every 6 h | checks every recorded download link |
| [Ledger and feeds](.github/workflows/ci.yml) | every push | type checks, tests, builds the website image and asks Dokploy to deploy it |
| [Files Worker](.github/workflows/worker.yml) | changes to `worker/`, daily | deploys the Worker that serves the R2 copies; the daily run only checks the bucket's settings |

A fork runs the sensors, tests and Pages feeds with no secrets. These turn on the optional parts:

| Name | Kind | Turns on |
|---|---|---|
| `DOKPLOY_DEPLOY_WEBHOOK` | secret | deploying each new website image |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` | secrets | deploying the files Worker and checking the bucket's settings |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | secrets | keeping copies of signed builds in R2 |
| `ARCHIVE_FILES_URL` | variable | the files Worker's address, for the copies' links |
| `SPOTIFY_CREDENTIALS` | secret | asking Spotify's desktop update service as well (a librespot `credentials.json`) |

## Built with

[Astro](https://astro.build) 7 (server output on Node 26) · TypeScript 7 · Tailwind CSS 4 · GSAP ·
[`@robyrew/ui`](https://github.com/RobyRew/ui) and [`@robyrew/web-config`](https://github.com/RobyRew/web-config) ·
[`@robyrew/astro-logto`](https://github.com/RobyRew/astro-logto) for sign-in · `node:sqlite` ·
Cloudflare R2 and Workers · GitHub Actions and Pages · Docker on Dokploy.

## Documentation

| Document | Covers |
|---|---|
| [docs/SPOTIFY_DOWNLOADS.md](docs/SPOTIFY_DOWNLOADS.md) | where Spotify's installers come from, and why versioned links expire |
| [docs/VERIFICATION.md](docs/VERIFICATION.md) | every signature check, the pinned identities, how to repeat them by hand |
| [docs/ANDROID_UPDATE.md](docs/ANDROID_UPDATE.md) | what is recorded for iPhone, iPad and Android, and why there are no files |
| [docs/adr/0001-ledger-v2.md](docs/adr/0001-ledger-v2.md) | the per-release ledger and how the v1 feeds are kept byte for byte |
| [ledger/README.md](ledger/README.md) | the ledger's layout, its status and the trust anchors |
| [web/README.md](web/README.md) | the website: routes, configuration, production, stored copies |

---

<sub>Not affiliated with Spotify. Spotify is a trademark of Spotify AB. The archive lists Spotify's own,
unmodified files and links to Spotify's servers first. Code under the [MIT License](LICENSE).</sub>
