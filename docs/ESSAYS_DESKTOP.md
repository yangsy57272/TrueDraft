# TrueDraft v0.4.3 — Writing studio / 独立文书系统

TrueDraft is the free, bilingual writing studio for personal statements and supplemental essays. It includes a shared writing workspace, school prompt catalog, 17 original guided exercises, eleven original fictional model essays with paragraph annotations, student-owned material and private references, and optional AI coaching informed by the relevant practice guides. Exercises and example reading work without an AI connection. The separately published [CollegeAtlas project](https://github.com/yangsy57272/CollegeAtlas) covers university research and application planning.

TrueDraft 是主文书与补充文书共用的免费双语写作工作台，提供选校题库、17 项原创实操练习、11 篇原创虚构示例及逐段解析、个人素材库与私人参考资料库，以及结合题目相关练习的可选 AI 辅导。练习和示例阅读无需 AI 服务。综合选校及申请规划由 [CollegeAtlas 独立项目](https://github.com/yangsy57272/CollegeAtlas) 提供。

## What's new / 本次更新

- Wider school discovery for first-time users, grouped school tools and an easy transition to the prompt workspace.
- Dashboard material counts and paginated, searchable private references with visible selection.
- 新用户拥有更宽敞的选校区，写作工具入口更集中；工作台显示资料数量，私人资料库支持分页及选中提示。

### Previous interface improvements / 上一版本界面完善

- A unified ivory and forest-green writing workspace, with the native product icon, responsive navigation and easier access to material, school prompts, exercises and essay reuse.
- A cleaner essay dashboard with category counts, search filters, and colour-coded writing tools. Save-version, word counts and feedback controls are visible above the draft.
- Actual macOS installer and fictional-profile workspace screenshots in both READMEs, plus a dedicated download section on the bilingual public site.
- 纸白与森林绿视觉体系、统一品牌图标、简化导航和重要写作功能入口。
- 文书工作台优先显示草稿，支持分类数量、搜索以及多彩工具入口；字数、版本和反馈操作集中于编辑器顶部。
- 中英文 README 加入真实 macOS 安装窗口及虚构档案截图，公开网站增加独立下载区域。

## Previous release highlights / 前期版本功能

- v0.4.1 adds a branded macOS drag-to-Applications installer for Apple Silicon and Intel Macs, with ZIP downloads still available.
- v0.4.1 新增 Apple Silicon 和 Intel Mac 的品牌化 DMG 拖拽式安装界面，继续提供 ZIP 下载。

- [Free school prompt library](https://yangsy57272.github.io/TrueDraft/supplements.html) with bilingual search by school, coverage and theme. All public worksheets run in the browser without a login or AI provider.
- The 2026–2027 catalog covers 144 institutions, with 484 recorded writing tasks across 121 schools. New or expanded tasks include Drexel Westphal, Florida State honors, Grinnell, Ohio State Stamps Eminence, Toronto Trinity College and the National University of Singapore. Programme-specific and externally reported entries include source links and scope notes; three schools still require portal verification (Florida A&M University, Morgan State University and the United States Military Academy at West Point).
- Evidence maps for every catalog question with bilingual preparation questions and review checks, plus encrypted worksheet notes, timed writing, paragraph review and per-field length checks. The workbench also supports custom personal-statement prompts.
- AI coaching focuses on explicit subquestions, proportional feedback for short answers, verifiable campus claims, and avoiding invented first-person examples. See the [AI evaluation notes](https://github.com/yangsy57272/TrueDraft/blob/main/docs/AI_EVALUATION.md) for the fictional test scenarios and results.
- [免费各校文书题库](https://yangsy57272.github.io/TrueDraft/supplements.html)，可按学校、收录状态及题型检索，在线练习无需注册或 AI。
- 2026–27 题库追踪 144 所学校，其中 121 所收录 484 项题目与写作任务。扩充德雷塞尔 Westphal、佛州州立荣誉项目、格林内尔、俄亥俄州立 Stamps Eminence、多伦多大学 Trinity College 和新加坡国立大学等项目题目，外部记录及专业特定题目注明来源和适用范围，佛罗里达农工大学、摩根州立大学和西点军校三所仍需在申请系统核实。
- 每道题目有双语素材地图、核对清单和加密保存的练习笔记，支持限时写作、逐段回查及逐栏字数检查，亦可用于自定义主文书题目。
- AI 辅导强化子问题、短答篇幅、学校事实出处及个人真实素材的反馈。评测情景与结果见 [AI 评测说明](https://github.com/yangsy57272/TrueDraft/blob/main/docs/AI_EVALUATION.md)。

## Install / 安装

- macOS: open the DMG, drag **TrueDraft.app** to Applications, then launch it from Applications. A ZIP download is also available. The bundle uses ad-hoc signing; macOS may ask you to confirm the download in Privacy & Security.
- Windows: run **TrueDraft-Windows-x64.exe**. The separate TrueDraft Writing shortcut opens the writing edition.
- Linux: extract the archive, run `./TrueDraft` or `./install.sh` to add a TrueDraft Writing menu entry.
- macOS：打开 DMG，将 **TrueDraft.app** 拖入 Applications（应用程序）后启动。也可下载 ZIP 版本。此版本使用临时签名，系统可能要求在隐私与安全性设置中确认打开。
- Windows：运行 **TrueDraft-Windows-x64.exe**，通过 TrueDraft Writing 快捷方式打开文书版。
- Linux：解压后运行 `./TrueDraft`，或通过 `./install.sh` 添加应用菜单入口。

## Upgrade and data / 升级与数据

TrueDraft is the renamed TrueDraft Essays writing edition. It retains the earlier writing profile at the following locations. CollegeAtlas retains the earlier comprehensive app's profile. Back up both directories before replacing an app. If you have an older comprehensive TrueDraft.app, install CollegeAtlas first and use it to verify your data before replacing that older app with the writing edition.

TrueDraft 为原 TrueDraft Essays 文书版的新名称，继续使用下列文书版数据目录。CollegeAtlas 继续使用原综合版数据目录。升级前建议备份两个目录。如仍安装旧综合版 TrueDraft.app，先安装 CollegeAtlas 确认原有数据，再替换旧应用。

| Platform | TrueDraft writing profile | CollegeAtlas planning profile |
| --- | --- | --- |
| macOS | `~/Library/Application Support/TrueDraft Essays` | `~/Library/Application Support/TrueDraft` |
| Windows | `%LOCALAPPDATA%\TrueDraft Essays` | `%LOCALAPPDATA%\TrueDraft` |
| Linux | `~/.local/share/TrueDraft Essays` | `~/.local/share/TrueDraft` |

## Learning library / 学习与私人资料库

The public content is original teaching material. The model essays use fictional experiences and, in a school-fit example, a fictional institution. The reference catalog covers the 2026–2027 cycle for 144 schools; 121 have recorded prompts (484 task entries, including conditional and shared questions). Twenty schools have no general supplement recorded; three still require portal confirmation. Some current-cycle summaries are based on linked external reports and are explicitly identified. Check your actual application before writing. Each task includes an evidence map grounded in the task wording, a worksheet, estimated word/character counts, timed writing practice, and a paragraph or per-field review. These work offline without AI. The app stores saved worksheets in the essay’s encrypted notes.

Private references can be pasted or imported as TXT, Markdown or a local JSON bundle. The optional open-source script `scripts/prepare-private-library.py` prepares a bundle from a folder of DOCX, XLSX, PDF and text files using local extraction. Install `openpyxl` and `pypdf` in a local Python environment for spreadsheet and PDF extraction. The script reports scan-only documents for OCR. Run it with a folder and an output JSON path outside the repository, and import from **My material & private references**. Imported content is encrypted in your account. If you specifically enable a reference for AI use, relevant short excerpts can be sent to your configured provider when requested. No model fine-tuning is performed by the app.

公开内容为原创教学资料，示例使用虚构经历。2026–2027 题库收录 144 所学校的覆盖状态，其中 121 所有题目，共 484 条题目与任务（含专业特定及共享题目）。20 所未记录通用附加题，3 所仍待在申请系统核实。部分题目基于本季外部记录，已标注来源链接。请核实正式申请系统。逐题素材地图、离线提纲、词数与字符估计、限时练习和逐段或逐栏检查均可无需 AI 使用，保存的练习表归入加密文书笔记。私人参考资料可粘贴或导入 TXT、Markdown、JSON；可选脚本在本地将 DOCX、XLSX、PDF 等提取为资料库 JSON。资料归个人账户并加密保存。只有明确允许 AI 使用的参考资料才会在请求辅导时选取简短相关片段发送至配置的服务商。系统使用知识检索来辅助教学，不执行模型微调。

## Downloads / 下载

[Windows x64](https://github.com/yangsy57272/TrueDraft/releases/download/essays-v0.4.3/TrueDraft-Windows-x64.exe) · [Apple Silicon](https://github.com/yangsy57272/TrueDraft/releases/download/essays-v0.4.3/TrueDraft-macOS-arm64.dmg) · [Intel Mac](https://github.com/yangsy57272/TrueDraft/releases/download/essays-v0.4.3/TrueDraft-macOS-x64.dmg) · [Linux x64](https://github.com/yangsy57272/TrueDraft/releases/download/essays-v0.4.3/TrueDraft-Linux-x64.tar.gz) · [Linux ARM64](https://github.com/yangsy57272/TrueDraft/releases/download/essays-v0.4.3/TrueDraft-Linux-arm64.tar.gz)
