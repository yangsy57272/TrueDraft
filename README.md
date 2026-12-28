# TrueDraft — Free College Essay Writing Studio

**Free open-source personal statement and supplemental essay writing, school prompt search, annotated model essays and optional AI coaching.**

[![Latest release](https://img.shields.io/github/v/release/yangsy57272/TrueDraft?label=download&color=1c684f)](https://github.com/yangsy57272/TrueDraft/releases/latest)
[![CI](https://github.com/yangsy57272/TrueDraft/actions/workflows/ci.yml/badge.svg)](https://github.com/yangsy57272/TrueDraft/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[Product website](https://yangsy57272.github.io/TrueDraft/) · [Try the free writing lab](https://yangsy57272.github.io/TrueDraft/writing.html) · [School prompt library](https://yangsy57272.github.io/TrueDraft/supplements.html) · [Download TrueDraft](https://github.com/yangsy57272/TrueDraft/releases/latest) · [中文说明](README.zh-CN.md) · [Installation guide](docs/ESSAYS_DESKTOP.md) · [Report an issue](https://github.com/yangsy57272/TrueDraft/issues)

TrueDraft gives students one space to plan, write and revise personal statements and supplemental essays. The public writing lab is free to use in a browser, with downloadable exercises and annotated original fictional examples. The desktop app adds private, encrypted writing material, a school prompt catalog, drafts, versions and optional AI coaching.

![TrueDraft writing dashboard with fictional personal statement and supplemental essay drafts](public/showcase/writing-workspace.jpg)

![TrueDraft school discovery and prompt coverage filter](public/showcase/school-discovery.jpg)


*Actual TrueDraft test workspace with fictional drafts.*

| Essay workspace | Guided writing lab |
| --- | --- |
| [![TrueDraft prompt, draft and coaching workspace](public/showcase/essay-workspace.jpg)](public/showcase/essay-workspace.jpg) | [![TrueDraft guided exercise catalogue](public/showcase/writing-lab.jpg)](public/showcase/writing-lab.jpg) |

## Writing tools

- 17 guided exercises, including story development, narrative and montage, school fit, academic interest, community, dialogue, curiosity, activities, challenges, outline and revision.
- 11 annotated original model essays to study paragraph-level writing choices.
- A unified writing workspace with school selection, 144 tracked institutions, 484 recorded tasks across 121 schools, and reuse planning. The prompt library includes current-cycle source links, evidence maps, offline worksheets, timed practice, and paragraph/field-by-field review.
- Searchable public prompt library, prompt-specific outlines, live word/character budgets, worksheet export, school-task progress filters and saved private notes.
- A searchable, paginated private library of student-owned stories, notes and references, with saved item counts, encrypted storage and explicit per-reference AI permission.
- Prompt-specific coaching, brainstorming, feedback, paragraph planning, revision checks, word and character counts, version comparison and export.

TrueDraft supports English and Simplified Chinese. Writing exercises, model essays, and local workspaces are available without an AI connection. AI coaching uses the provider you configure. See the [real-model evaluation](docs/AI_EVALUATION.md) for the test scenarios, observed results and limitations.

## Install TrueDraft

Choose your computer's file from the [TrueDraft release page](https://github.com/yangsy57272/TrueDraft/releases/latest).

| Platform | File |
| --- | --- |
| Windows x64 | [TrueDraft-Windows-x64.exe](https://github.com/yangsy57272/TrueDraft/releases/latest/download/TrueDraft-Windows-x64.exe) |
| macOS, Apple Silicon | [TrueDraft-macOS-arm64.dmg](https://github.com/yangsy57272/TrueDraft/releases/latest/download/TrueDraft-macOS-arm64.dmg) |
| macOS, Intel | [TrueDraft-macOS-x64.dmg](https://github.com/yangsy57272/TrueDraft/releases/latest/download/TrueDraft-macOS-x64.dmg) |
| Linux x64 | [TrueDraft-Linux-x64.tar.gz](https://github.com/yangsy57272/TrueDraft/releases/latest/download/TrueDraft-Linux-x64.tar.gz) |
| Linux ARM64 | [TrueDraft-Linux-arm64.tar.gz](https://github.com/yangsy57272/TrueDraft/releases/latest/download/TrueDraft-Linux-arm64.tar.gz) |

[Verify downloads (SHA256)](https://github.com/yangsy57272/TrueDraft/releases/latest/download/SHA256SUMS.txt) · [Release notes](https://github.com/yangsy57272/TrueDraft/releases/latest)

On macOS, open the DMG and drag **TrueDraft** to Applications. ZIP archives are also available on the release page.

![TrueDraft native macOS drag-to-Applications installer](public/showcase/macos-installer.jpg)

See the [installation and backup guide](docs/ESSAYS_DESKTOP.md) for upgrading from TrueDraft Essays and retaining your writing profile.

## Develop locally

Node 22 and npm are required. Install dependencies, configure the environment from `.env.example`, migrate and seed SQLite, and start the app.

```sh
npm ci
npm run db:migrate
npm run db:seed
npm run scorecard:import
npm run cds:import
npm run supplements:import
npm run dev
```

For macOS desktop builds, use Python 3.10+ and install `python3 -m pip install -r scripts/desktop/dmg-requirements.txt` in your build environment. Set `DMG_PYTHON` to your virtual environment’s Python executable if needed.

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run quality:check` to verify changes. `npm run desktop:build` creates the TrueDraft writing-edition archive or installer. `npm run preview:build` creates the public static learning site.

## Related project

[CollegeAtlas](https://github.com/yangsy57272/CollegeAtlas) is an independent college research and application planning project with its own repository and releases. Both projects preserve their existing separate local profiles.

TrueDraft is MIT licensed. Public teaching materials are original. Private references and student data are kept in local accounts.
