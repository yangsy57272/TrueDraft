# TrueDraft Essays 0.1.0 · 独立文书版

TrueDraft Essays is a standalone local writing workspace for undergraduate applications. It installs alongside TrueDraft and opens directly to the essay dashboard. Choose schools, see their recorded supplemental prompts, and create or continue drafts. The editor includes prompt decoding, brainstorming, revision feedback, word counts, version history and export. AI coaching uses a provider you configure in Settings. You can draft and plan offline.

TrueDraft Essays 是独立的本科申请文书工作台。可与完整版 TrueDraft 同时安装，启动后直接进入文书中心。选校与补充文书页面集中展示学校、题目、字数、填答要求、写作进度及逐题辅导入口。文书编辑器保留审题、头脑风暴、修改反馈、字数统计、版本记录和导出功能。在设置中配置 AI 服务后即可使用 AI 辅导。离线时也可以写作和规划。

## Install / 安装

- macOS: Extract the ZIP and open **TrueDraft Essays.app**. The app uses ad-hoc signing. macOS may ask you to confirm the download in Privacy & Security.
- Windows: Run **TrueDraft-Essays-Windows-x64.exe**. Use the TrueDraft Essays Start menu entry to launch or stop the app.
- Linux: Extract the archive and run `./TrueDraft-Essays`. Run `./install.sh` to add an application-menu entry. Keep the extracted directory.
- macOS：解压 ZIP，打开 **TrueDraft Essays.app**。此版本使用临时签名，系统可能需要在隐私与安全性设置中选择仍要打开。
- Windows：运行 **TrueDraft-Essays-Windows-x64.exe**，使用独立的开始菜单入口启动或停止。
- Linux：解压后运行 `./TrueDraft-Essays`，也可以运行 `./install.sh` 添加应用菜单入口。请保留解压目录。

## Data / 数据

Separate local profile and sign-in session, including a separate database, encryption key and AI connection. To move an existing draft, export its text from TrueDraft and paste it into a new Essays workspace.

- macOS: `~/Library/Application Support/TrueDraft Essays`
- Windows: `%LOCALAPPDATA%\TrueDraft Essays`
- Linux: `~/.local/share/TrueDraft Essays` (or the equivalent XDG data directory)

文书版拥有独立的本地数据库、加密密钥、登录会话及 AI 配置。如需迁移完整版的草稿，请先导出文书内容，再粘贴到文书版的新工作区。备份时保存整个应用数据目录。

## Prompt catalog / 题库

The bundled 2026–2027 reference catalog includes 134 schools, 98 with recorded prompts (428 institution-prompt entries), and coverage statuses for the remaining schools. Tasks may include choice, optional, programme-specific and material-submission requirements. Official links and external coaching links are shown when recorded. Always confirm current wording and requirements in the application portal. Add any missing school or question manually. Topic-based coaching hints are available offline, with prompt-specific AI coaching available after configuring a provider.

内置 2026–2027 申请季参考题库，包含 134 所学校的覆盖状态，其中 98 所收录题目，共 428 条学校对应的题目记录。请在申请系统核对本季实际题目、字数及适用要求，缺少的学校或题目可手动添加。题目分类和写作切入点可离线使用，配置 AI 服务后可进行针对具体题目的辅导。

## Build / 构建

With the repository's Node version and dependencies installed, run `npm run desktop:build:essays`. The resulting archive/installer is in `dist/`. The source is shared with the full TrueDraft app.
