# Connect an AI API to TrueDraft

[简体中文](AI_CONNECTION.zh-CN.md) · [Desktop installation and backups](DESKTOP.md)

AI feedback is optional. In the desktop app, open an essay and choose **Open AI settings**, or go to **Settings → AI connection settings**. Use a key issued in your provider's API console. API usage is managed and billed through the provider's API account or project. Check that account for available credits and usage limits.

## Match your key to the service

| API key from | Choose in TrueDraft | Service address | Official pages |
| --- | --- | --- | --- |
| OpenAI (GPT) | **OpenAI API** | `https://api.openai.com/v1` (prefilled) | [Create an API key](https://platform.openai.com/api-keys) · [API billing and credits](https://platform.openai.com/account/billing/overview) |
| Anthropic (Claude) | **Claude API** | `https://api.anthropic.com` (prefilled) | [Create a Developer API key](https://platform.claude.com/keys/api-keys) · [API billing and credits](https://platform.claude.com/spending/billing) |
| Google (Gemini) | **Other compatible service** | `https://generativelanguage.googleapis.com/v1beta/openai` | [Create an API key in Google AI Studio](https://aistudio.google.com/api-keys) · [AI Studio projects and billing](https://aistudio.google.com/projects) |

- **OpenAI**. Use a project key with permission to run the selected model. Choose a text model that supports Chat Completions and JSON-schema structured outputs. [OpenAI API quickstart](https://developers.openai.com/api/docs/quickstart) · [Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=chat)
- **Claude**. Create a Developer API key scoped to a workspace. Choose a Claude model with structured outputs. [Claude API key guide](https://platform.claude.com/docs/en/get-api-key) · [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- **Gemini**. Paste the address in the table and enter the Google AI Studio key for that project. Select a text model returned by the list, or enter the exact Gemini model ID. If you need paid access, find the project in AI Studio and choose **Set up billing**. Confirm availability for your project with TrueDraft's connection test. [Gemini compatibility documentation](https://aistudio.google.com/docs/openai) · [Gemini API billing guide](https://aistudio.google.com/docs/billing#setup-billing)

For a local or LAN service, choose **Local or LAN AI**, enter the service's listening address and use the no-key option if it supports unauthenticated use. For other providers or gateways, choose **Other compatible service**, use the provider's base URL, and confirm that its Chat Completions endpoint supports streaming and JSON-schema structured outputs.

## Test and save

1. Paste the API key in the **API key** field. Keep the key out of screenshots, bug reports and the service address.
2. Choose **Load available models** and select one, or enter its exact ID using **Enter model manually**. You can also leave the model field blank and let **Test and save** look up the available models.
3. Select **Test and save**. TrueDraft sends a short example request to check the model's response format. Cloud services may charge for that request. TrueDraft asks for consent before sending material for analysis.
4. Open an example essay with fictional text and request feedback to check the full workflow on your account. After a restart, check that the settings still show your service, model and saved-key status.

A failed test leaves the previous connection in place. After saving, TrueDraft keeps the encrypted key on this device and clears the input field. When changing only the model at the same address, leave the key field blank to reuse it.

| If you see | Check first |
| --- | --- |
| Key rejected | The key was created by the selected service, it is active, and its project or workspace has API access. |
| Model or endpoint unavailable | The service address and exact model ID match the provider's documentation and your account's model access. |
| Response format unsupported | Choose a text model that supports streaming structured replies and run the test again. |
| Rate limit or usage limit | Check the API project's quota, billing status and credits. |
