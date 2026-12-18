# TrueDraft

**你的故事，你的声音。更清晰、更透明的文书反馈。**

[产品概览](https://yangsy57272.github.io/TrueDraft/overview.zh-CN.html) · [免注册互动演示](https://yangsy57272.github.io/TrueDraft/demo.html) · [观看视频介绍](https://youtu.be/F54ArhEXGnc) · [English](README.md) · [下载 TrueDraft](https://github.com/yangsy57272/TrueDraft/releases/tag/essays-v0.2.0) · [下载 CollegeAtlas](https://github.com/yangsy57272/TrueDraft/releases/tag/collegeatlas-v0.3.0) · [反馈问题](https://github.com/yangsy57272/TrueDraft/issues) · [参与贡献](CONTRIBUTING.md)

这个开源项目提供两个独立的双语桌面应用。

| 应用 | 主要用途 | 下载 |
| --- | --- | --- |
| **TrueDraft v0.2.0** | 主文书、补充文书、选校题库、实操练习、示例文书解析、私人素材库及可选 AI 辅导 | [文书版](https://github.com/yangsy57272/TrueDraft/releases/tag/essays-v0.2.0) |
| **CollegeAtlas v0.3.0** | 专业探索、院校研究、选校清单、申请截止日期、预算及行动计划 | [综合规划版](https://github.com/yangsy57272/TrueDraft/releases/tag/collegeatlas-v0.3.0) |

TrueDraft 是原 TrueDraft Essays 独立文书系统的新名称，原综合申请规划系统改名为 CollegeAtlas。两个应用分别保留各自的本地数据，均支持简体中文与英文。

[![观看视频：I Built a Free College Application Tool Because Applying to College Is a Nightmare（YouTube）](https://img.youtube.com/vi/F54ArhEXGnc/maxresdefault.jpg)](https://youtu.be/F54ArhEXGnc)

▶ **[在 YouTube 观看 8 分钟视频介绍](https://youtu.be/F54ArhEXGnc)**（英文）：为什么做 TrueDraft，以及学生如何使用它。

## 可以做什么

TrueDraft 提供 17 项可直接填写的原创写作练习、11 篇原创示例及逐段解析、私人素材库、字数和字符统计、文书筛选以及按题型调取知识的 AI 辅导。下列综合申请规划功能在 CollegeAtlas 中可用。

- **从你做过的事出发：** 整理课程、活动和兴趣（也可粘贴简历并逐条确认），再列出想考虑的专业。可按 Common App、UC 或 UCAS 的格式导出活动和荣誉，自动检查字数，直接复制粘贴。
- **为你的专业找大学：** 查询 1,573 所美国大学，以及英国、香港、加拿大、澳大利亚和新加坡的专业项目。冲刺 / 匹配 / 保底建议会写明依据——录取率、你的成绩位置、毕业率——分组由你决定。
- **自己核对数据：** 学校页面展示学校公布的 Common Data Set 和美国教育部数据，每项都标明来源和年份。
- **管理申请进度：** 集中管理选校清单、申请轮次、材料清单和截止日期。只有两份官方公布一致时才自动填写日期，并附链接。按学校估算费用（未知费用明确标出）和剩余工作量。
- **知道今天做什么：** 行动中心在你预留的时间内，推荐最多三项可以立即开始的任务，并说明原因。推荐信追踪会提醒你何时请老师写推荐信、何时跟进、确认提交和致谢，并生成给推荐人的个人情况表。
- **写作和修改文书：** 主文书写作指南，以及 134 所大学 2026–27 申请季的补充文书题目，可从任一题目开始写。文书复用规划会把各校题目按类型分组，让一篇扎实的核心稿改写后用于多所学校，而不必每篇从零开始。草稿自动保存，可逐词比较版本并导出。
- **按需使用 AI 辅导：** 理解题目、头脑风暴、获得引用你原句的反馈并转成修改计划，支持英文、中文或双语。AI 不会替你写文书。

## 界面截图

以下截图来自桌面版，学生为虚构人物。院校数据来自 TrueDraft 有来源的记录；文书与反馈为[预先写好的示例（英文）](docs/EXAMPLE_FEEDBACK.md)，并非实时 AI 回复。

![冲刺、匹配、保底院校建议，附录取率、成绩区间和毕业率](docs/images/zh-recommendations.png)

![申请行动中心：今天先做这几件事](docs/images/zh-todays-focus.png)

![文书工作区：草稿旁显示最重要的一项修改和修改任务](docs/images/zh-essay-feedback.png)

## 先在线体验

打开[免费 TrueDraft 写作实验室](https://yangsy57272.github.io/TrueDraft/writing.html)，无需登录即可阅读示例文书和下载实操练习。

打开[互动演示](https://yangsy57272.github.io/TrueDraft/demo.html)，跟随一个完整的虚构申请案例，体验选校、当天计划、反馈原句定位和修改对照。无需注册或 AI 密钥；刷新后重置。也可查看[完整七步导览图](https://yangsy57272.github.io/TrueDraft/walkthrough-full.zh-CN.jpg)。

[查看 0.2.3 更新说明（英文）](RELEASE_NOTES.md) · [质量评测方法与局限（英文）](docs/QUALITY.md) · [体验测试流程（英文）](docs/USER_TESTING.md)

## 开始使用

请从 [TrueDraft v0.2.0](https://github.com/yangsy57272/TrueDraft/releases/tag/essays-v0.2.0) 或 [CollegeAtlas v0.3.0](https://github.com/yangsy57272/TrueDraft/releases/tag/collegeatlas-v0.3.0) 下载适合电脑的版本。下表使用文书版文件名，综合规划版文件名以 `CollegeAtlas-` 开头。

| 你的电脑 | 下载文件 | 接下来 |
| --- | --- | --- |
| Windows（64 位） | `TrueDraft-Windows-x64.exe` | 运行安装程序。之后从桌面或开始菜单的快捷方式重新打开。 |
| Apple 芯片 Mac（M1 及以后） | `TrueDraft-macOS-arm64.zip` | 解压后打开 `TrueDraft.app`。 |
| Intel 芯片 Mac | `TrueDraft-macOS-x64.zip` | 解压后打开 `TrueDraft.app`。 |
| Linux（64 位电脑） | `TrueDraft-Linux-x64.tar.gz` | 解压后运行一次 `sh install.sh`，把 TrueDraft 加入应用菜单，之后从菜单打开。 |
| Linux（ARM） | `TrueDraft-Linux-arm64.tar.gz` | 与 Linux x64 相同。 |

不确定自己的 Mac 是哪种？点屏幕左上角的苹果菜单 →「关于本机」，看「芯片」（Apple M…）或「处理器」（Intel）。每个版本都附有 `SHA256SUMS.txt`，可用来核对下载文件。

桌面版在浏览器中打开，数据保存在本机，写作和规划可离线使用。关闭浏览器标签页后，从快捷方式或应用菜单再次打开 TrueDraft，就能回到之前的内容。Windows 开始菜单里有「Stop TrueDraft」可退出；macOS 和 Linux 的退出方法见[桌面版指南（英文）](docs/DESKTOP.md)。

**AI 是可选功能。** 在文书页点「打开 AI 设置」（或进入「设置 → AI 连接设置」），选择服务，粘贴 API Key，然后点「测试并保存」。保存后，API Key 输入框会保持空白，这是正常的：输入框下方会提示密钥已保存，重开后继续使用。只换模型时，密钥留空即可。测试失败时，原来可用的连接不会被替换。云端服务可能收费，分析文书前需要确认数据处理。 [GPT、Claude 和 Gemini 配置与开通指南](docs/AI_CONNECTION.zh-CN.md)。

**升级？** 查看 [TrueDraft 文书版安装指南](docs/ESSAYS_DESKTOP.md) 或 [CollegeAtlas 安装指南](docs/COLLEGEATLAS_DESKTOP.md)，保留两套应用原有的数据。

AI 可能出错，选校分组也不保证录取或经济可负担性。请以学校官网和申请系统中的最新要求为准。

## 参与项目

欢迎报告问题、改进翻译与无障碍体验，或提供带官方来源的数据更正。请阅读[贡献指南（英文）](CONTRIBUTING.md)，反馈时使用虚构示例，避免公开个人文书、API 密钥或申请资料。

如果 TrueDraft 对你有帮助，欢迎点亮 Star，或把项目分享给正在准备申请的同学。

本项目采用 [MIT 许可证](LICENSE)，版权所有 © 2026 Shiyi Yang。第三方依赖和外部材料保留各自的许可条款。TrueDraft 与 Common App 或任何大学均无隶属关系。
