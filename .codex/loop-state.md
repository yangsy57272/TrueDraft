# TrueDraft release verification — loop state

Updated: 2026-12-13 (UTC) · Target: **v0.2.2** · Verdict: **NOT READY** (one failed check: the public overview pages do not reach the demo). Upgrade safety for v0.2.1 users: **PASS**.

## Identifiers

| Item | Value |
| --- | --- |
| `main` | `030c68f0e53e501f5d7ce401def4a6f73c32f20d` |
| `desktop-v0.2.2` | tag object `9e0481f1…`, commit `030c68f0…` (same as `main`) |
| `desktop-v0.2.1` | commit `033374030a9bc46ee5f2cca3e50f826d2cca91c9` |
| CI run (main, push) | 49000808999 — success (typecheck/lint/unit; integration + browser) |
| Desktop packages run (tag) | 49000850283 — success: 5 package jobs + release; upgrade steps from v0.2.1 passed on Windows x64 and macOS arm64 |
| Pages deploy (main) | Public interactive preview — success on `030c68f` |

## Environment for hands-on checks

Ubuntu 24.04.5 LTS, x86_64 (headless container). Package: `TrueDraft-Linux-x64.tar.gz` (payload version 0.2.2; v0.2.1 package version 0.2.1). Launch path: the `Exec` line of `TrueDraft.desktop` written by `install.sh` (applications-menu entry). Browser: Playwright Chromium opening the URL TrueDraft passes to `xdg-open`. Quit: `./TrueDraft --stop` (documented Linux method). Offline: run inside a loopback-only network namespace (`unshare -n`; HTTPS to github.com fails). Profiles: disposable `XDG_DATA_HOME` directories; no pre-existing user profile on the machine was touched. AI: synthetic OpenAI-compatible service on 127.0.0.1:8099 (key `sk-synthetic-good`, models `synthetic-mini`/`synthetic-pro`, 401 for other keys, 404 for unknown models, configurable delay/503). No live provider account was used.

## Results

Legend: H = hands-on (Linux x64), CI = GitHub Actions evidence, — = not tested.

| # | Check | Result | Evidence |
| --- | --- | --- | --- |
| 1a | main SHA / tag SHA recorded; CI on exact main; package workflow on exact tag | PASS (CI) | runs above |
| 1b | EN + ZH overview pages reach the **current release** | PASS (H) | "Download for desktop"/"下载桌面版" → `/releases/latest` → 302 to `desktop-v0.2.2` |
| 1c | EN + ZH overview pages reach the **demo** | **FAIL (H)** | Neither page has any link to `demo.html` (which loads, HTTP 200). Links on EN: Latest desktop release, See all seven steps…, Download for desktop, Read the full illustrative draft…, Installation and backup guide, Release notes, Source on GitHub. ZH equivalent. |
| 1d | All five installers listed; SHA-256 match | PASS (H) | Release body table lists Windows x64, macOS Apple Silicon, macOS Intel, Linux x64, Linux ARM64; `sha256sum -c SHA256SUMS.txt` OK for all 5 |
| 1e | v0.2.1 still downloadable | PASS (H) | `desktop-v0.2.1` Linux x64 downloaded; checksum OK; release linked from v0.2.2 notes |
| 2a | Fresh install → draft + school + task → quit → reopen from launcher → all present (online) | PASS (H) | Draft status "Saved 12:16 AM"; Rice University added; "Rice University · Verify application requirements" → "Progress saved. Your plan has been recalculated."; `--stop` exit 0; reopened on a new port; draft text, school and completed task all present |
| 2b | Same with AI off and internet disconnected | PASS (H) | Settings showed AI off; same three changes saved and present after reopen inside network namespace |
| 2c | Other OS installers (Windows, macOS arm64/x64, Linux arm64) | PASS (CI only) | Clean install + restart-with-existing-data smoke per platform |
| 3 | v0.2.1 profile (draft + AI) → backup → stop → v0.2.2 same profile | PASS (H) | v0.2.1 saved AI ("Saved and active now…"); backup of ai-connection.enc, settings.json, truedraft.sqlite(+wal/shm); app folder replaced in place; v0.2.2 opened the 1,843-char draft unchanged; settings showed "Current connection · Local or LAN AI · synthetic-mini / API key saved. TrueDraft will reuse it after reopening."; key field empty; **Test and save → "Connection tested and saved."** and the synthetic service logged an authorised request (saved key reused) |
| 4a | Essay AI setup link | PASS (H) | Essay notice "Connect an AI service to get feedback on your draft. Open AI settings" → `/settings#ai-connection` |
| 4b | Model selection | PASS (H) | Blank model + Test and save → "Choose a model, then test and save." with options synthetic-mini/synthetic-pro → saved |
| 4c | Manual model entry | PASS (H) | synthetic-pro typed → "Connection tested and saved." |
| 4d | Bad key keeps working connection | PASS (H) | "The AI service rejected this API key or its permissions. Check the key in AI settings." Saved connection and `ai-connection.enc` unchanged |
| 4e | Missing model keeps working connection | PASS (H) | "The AI service couldn’t find the model or API endpoint. Check the model name and service address." Saved connection unchanged |
| 4f | After restart: service, model, key status visible | PASS (H) | "Current connection · Local or LAN AI · synthetic-pro" + "API key saved. TrueDraft will reuse it after reopening." |
| 4g | Model change → consent before next analysis | PASS (H) | Dialog: "Current model: synthetic-mini" + "You changed the AI model. Confirm before sending this material to the selected model." |
| 4h | Reload during pending request | PASS (H) | "The last feedback request is still in progress. This view updates when the result is ready." |
| 4i | Reload after failed request; earlier feedback accessible | PASS (H) | "The AI service is unavailable right now. Nothing was changed — please try again in a few minutes." + Try again; history lists 3 completed + 1 failed; earlier report page HTTP 200 |
| 4j | Live providers (OpenAI API, Claude API) | — | Untested: no live accounts used |
| 5a | Find the correct installer (EN/ZH) | PASS with hesitation (H, heuristic) | Release table is bilingual and clear; no hint on how to tell Apple Silicon vs Intel or x64 vs ARM64 |
| 5b | Understand how to reopen / quit (EN/ZH) | FAIL for ZH, partial for EN (heuristic) | Reopen/quit steps exist only in English `docs/DESKTOP.md` ("Later, use the desktop or Start menu shortcut", "Run `sh install.sh` once…", "Stop with `./TrueDraft --stop`"); ZH link "安装与备份指南" opens that English page; release ZH section has no reopen/quit steps. Launching again while running correctly reopens the running app (H). |
| 5c | Blank API key field means "saved" (EN/ZH) | PASS (H) | Empty field (no placeholder) with help text "API key saved. Leave this blank when changing only the model." / "密钥已保存。只换模型时可以留空。" and status "API key saved. TrueDraft will reuse it after reopening." / "密钥已保存，重开后会继续使用。" |

Usability results are a reviewer walk-through, not a study with real student testers.

## Open findings (retest conditions)

1. **Overview pages don't link the demo.** Repro: open https://yangsy57272.github.io/TrueDraft/ and `/overview.zh-CN.html`; no link to `demo.html`, while `docs/DESKTOP.md` says "New here? Try the public `/demo` first". Retest: both pages show a visible demo link that loads `demo.html` (HTTP 200) with the matching language available.
2. **No Chinese install / reopen / quit guidance.** Repro: on `overview.zh-CN.html` choose "安装与备份指南" → English `docs/DESKTOP.md`; the v0.2.2 release "中文更新" section covers AI and backup only. Retest: a Chinese guide (or Chinese section) linked from the ZH overview and release notes explains which package to pick (incl. how to tell Apple Silicon from Intel), how to reopen on each OS, and how to quit.
3. **Quitting on macOS/Linux requires a terminal command.** Repro: follow `docs/DESKTOP.md` — macOS: run `"/path/to/TrueDraft.app/Contents/MacOS/TrueDraft" --stop`; Linux: `./TrueDraft --stop`; nothing in the app or menu quits it. Retest: a non-terminal way to quit (in-app control or menu entry) is documented and works, or the guide explains that leaving it running is safe.

Minor note (not counted): the consent dialog names the provider as "AI service (http://127.0.0.1:8099)" for a Local/LAN connection.

## Evidence files (session scratchpad, not committed)

`/tmp/claude-0/-home-user-truedraft/427d870e-b4db-532a-842c-a08b5cdf77fb/scratchpad/v022/` — `evidence.log` (timestamped log), `ai-stub.log`, screenshots under `fresh-online/`, `fresh-offline/`, `upgrade/`, `ai/`, `usability/`, harness scripts `td.mjs`, `fresh.mjs`, `upgrade.mjs`, `ai.mjs`, `usability.mjs`, `ai-stub.mjs`.
