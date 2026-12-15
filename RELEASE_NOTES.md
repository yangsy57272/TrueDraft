# TrueDraft 0.2.3

- Fixed the essay editor so long words wrap within the text area and the toolbar sits below the last line. The line you are typing stays visible as the draft grows.
- To upgrade, stop TrueDraft, back up the complete data directory, and replace the application. Reopen TrueDraft with the same data directory to keep your drafts. See the [desktop guide](docs/DESKTOP.md) for the directory on each platform.

修复文书编辑器中的长单词换行问题，当前输入行保持可见，操作栏位于草稿下方。升级前请退出 TrueDraft 并备份完整数据目录，再替换应用。重新打开时沿用原数据目录即可继续编辑草稿。各平台的数据位置见[桌面版指南](docs/DESKTOP.md)。

---

# TrueDraft 0.2.2

- Connect to AI from the essay workspace. Paste a key from your provider and choose **Test and save**. TrueDraft can suggest available models for the official OpenAI and Claude APIs. You can also choose or enter a model yourself.
- A failed test keeps the previous connection. Settings show the saved service, model, and whether a key is stored. Restarting on the same profile restores the connection.
- Feedback errors distinguish rejected keys, missing models or endpoints, and temporary service problems. Reopening an essay shows unfinished requests and failure reasons alongside prior feedback.
- Before upgrading from 0.2.1, stop TrueDraft and back up the full data directory. Replace the app and keep that directory. The update reads existing drafts and encrypted AI settings without a new database migration. **0.2.1** remains available from its [release page](https://github.com/yangsy57272/TrueDraft/releases/tag/desktop-v0.2.1).

For the installation and backup steps, see the [desktop guide](docs/DESKTOP.md).

# TrueDraft 0.2.1 — Practical tools for application season

- **Recommendation letters.** Record who is writing for you and which schools need each letter. TrueDraft suggests when to ask (about six weeks before the earliest upcoming deadline), follow up, send your materials, confirm the letter and say thank you. These steps also appear in the application action centre. Each recommender gets a brag sheet built from your profile, ready to edit and send yourself. Recommender details are stored encrypted in your profile and are never included in AI requests.
- **Essay reuse planner.** The supplemental prompts on your list are grouped by what they ask: why this major, why this school, community, challenge, an activity, curiosity, identity, quick takes and additional information. See how many prompts can start from a shared core draft, how long to write it, and which of your existing drafts could be adapted. "Start from" opens a new supplement prefilled with your own earlier draft. "Why this school?" answers are never counted as reusable. Grouping uses keyword rules and is a planning hint; always answer each school's exact prompt.
- **Activities list export.** Your profile's activities and honors, laid out for Common App (10 activities, 5 honors, with character counts for each field), the UC application (up to 20 activities and awards) and UCAS (sorted into material for personal statement questions 2 and 3). Copy field by field, with checks for missing grades, hours, organisation or recognition level. It reformats what you entered; nothing is generated.
- The product overview now shows a seven-step walkthrough captured from the desktop app, in English and Chinese, and the READMEs have new screenshots.

## Installing and updating

Choose the package for your system: Windows x64, macOS arm64/x64, or Linux arm64/x64. See `docs/DESKTOP.md` for platform requirements, unsigned-package information and optional AI configuration.

Before updating, stop TrueDraft and back up its complete data directory, including `truedraft.sqlite`, `settings.json` and any encrypted AI settings. Replace the application and keep the existing data directory. This release adds no database schema migration. Recommenders are saved inside your profile: if you add recommenders and later go back to 0.2.0, saving your profile in 0.2.0 removes them, so restore your backup instead of downgrading.

## Evidence and limits

Release binaries are built and smoke-tested on each supported platform by the Desktop packages workflow, including a restart that keeps existing data. The new tools have unit, integration and browser tests, including accessibility and phone-width checks. Recommendation timing and prompt grouping are planning aids, not institutional requirements; confirm each school's rules in its portal.

---

# TrueDraft 0.2.0 — A clearer next step

- Try a bilingual, no-account interactive demo with a complete fictional application case. Add/remove colleges, inspect grouping reasons, handle sample tasks, trace an essay quote and compare an illustrative revision.
- The application action centre now selects up to three ready steps within work minutes already allocated for today, shows writing dependencies, and identifies shared statements that support multiple schools.
- School pages bring grouping inputs, source periods and missing assessments together. Essay passage feedback can be traced to source paragraphs and character locations; normalized quote selection works with smart punctuation and whitespace.
- Public quality fixtures expose expected/observed results and a reproducible source digest. These are deterministic regression checks, not a live-model score or user-study result.
- Public preview hosting, English/Chinese introductions, desktop backup guidance and an anonymous formative user-test protocol make trying and evaluating the project easier.

## Installing and updating

Choose the release package matching your system: Windows x64, macOS arm64/x64, or Linux arm64/x64. Runtime and reference data are bundled. See `docs/DESKTOP.md` for platform requirements, unsigned-package information, stopping the app and optional AI configuration.

Before updating an existing installation, stop TrueDraft and back up its complete data directory, including `truedraft.sqlite`, `settings.json` and any encrypted AI settings. Keep the decryption settings with the database and do not share them. Replace the application with the new package; retain the existing data directory. Reinstalling uses that directory. Do not open the same profile in two versions at once. This release adds no database schema migration.

After installing: try the fictional demo, create a workspace with your own draft, and open My list → Application action centre to plan your next step. AI remains optional. Cloud-provider access and charges are separate; the demo requires neither.

## Evidence and limits

Release binaries are built and smoke-tested on each supported platform by the Desktop packages workflow, including a restart preserving existing data. See the exact tag's Actions run for its result. No independent educator review, live-model quality measurement or real-user study is claimed. Read `docs/QUALITY.md` and `docs/USER_TESTING.md` for methods and remaining validation.
