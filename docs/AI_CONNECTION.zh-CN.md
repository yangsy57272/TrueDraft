# 在 TrueDraft 里配置 AI API

[English](AI_CONNECTION.md) · [桌面版安装与备份（英文）](DESKTOP.md)

AI 反馈是可选功能。在桌面版打开一篇文书，点「打开 AI 设置」，或者进入「设置 → AI 连接设置」。请使用服务商 API 控制台签发的密钥。API 用量和费用由服务商的 API 账户或项目管理，可在相应的控制台查看额度和用量限制。

## 按密钥来源选择服务

| 密钥来自 | TrueDraft 里选 | 服务地址 | 官方入口 |
| --- | --- | --- | --- |
| OpenAI（GPT） | **OpenAI API** | `https://api.openai.com/v1`（已预填） | [创建 API Key](https://platform.openai.com/api-keys) · [API 账单与充值](https://platform.openai.com/account/billing/overview) |
| Anthropic（Claude） | **Claude API** | `https://api.anthropic.com`（已预填） | [创建 Developer API Key](https://platform.claude.com/keys/api-keys) · [API 账单与充值](https://platform.claude.com/spending/billing) |
| Google（Gemini） | **其他兼容接口** | `https://generativelanguage.googleapis.com/v1beta/openai` | [在 Google AI Studio 创建 API Key](https://aistudio.google.com/api-keys) · [AI Studio 项目与计费](https://aistudio.google.com/projects) |

- **OpenAI**。使用有权调用所选模型的项目密钥，选择支持 Chat Completions 和 JSON Schema 结构化输出的文本模型。 [OpenAI API 入门](https://developers.openai.com/api/docs/quickstart) · [结构化输出](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=chat)
- **Claude**。创建一个限定到工作区的 Developer API Key，选择支持结构化输出的 Claude 模型。 [Claude API 密钥指南](https://platform.claude.com/docs/en/get-api-key) · [结构化输出](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- **Gemini**。粘贴上表的服务地址，填入对应 Google AI Studio 项目的密钥。从列表选文本模型，或手动填入准确的 Gemini 模型 ID。需要付费用量时，在 AI Studio 找到对应项目，点 **Set up billing**。以 TrueDraft 对该项目和模型的连接测试为准。 [Gemini 兼容接口文档](https://aistudio.google.com/docs/openai) · [Gemini API 计费指南](https://aistudio.google.com/docs/billing#setup-billing)

使用本机或局域网 AI 时，选「本机或局域网 AI」，填服务监听的地址。服务支持无密钥访问时，可勾选无密钥选项。使用其他网关时，选「其他兼容接口」，填服务商提供的基础地址，并确认其 Chat Completions 接口支持流式输出和 JSON Schema 结构化回复。

## 测试并保存

1. 把密钥粘贴到「API Key」栏。请在分享截图、提交问题或填写服务地址时避开密钥。
2. 点「读取可用模型」并选择模型，或点「手动填写模型」输入准确的模型 ID。也可以先留空，再点「测试并保存」读取模型。
3. 点「测试并保存」。TrueDraft 会发送一条简短的示例消息来检查回复格式，云端服务可能对这次请求计费。提交材料做分析前，TrueDraft 会请你确认。
4. 用一篇虚构文书请求反馈，确认整个流程在你的账户中可用。重开后，到设置里查看服务、模型和密钥保存状态。

测试失败时，原来的连接会继续保留。保存成功后，输入框会清空，密钥加密保存在本机。服务地址不变、只换模型时，密钥留空即可复用。

| 提示 | 先检查 |
| --- | --- |
| 密钥被拒绝 | 密钥是否由所选服务签发、是否有效，以及对应项目或工作区是否有 API 调用权限。 |
| 找不到模型或接口 | 服务地址、准确的模型 ID，以及你的账户是否有该模型权限。 |
| 回复格式不支持 | 改用支持流式结构化回复的文本模型，再测试一次。 |
| 请求限流或用量不足 | 查看 API 项目的配额、计费状态和余额。 |
