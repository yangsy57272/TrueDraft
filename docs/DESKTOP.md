# TrueDraft desktop app

New here? Try the public `/demo` first; it needs no account or AI key and uses only fictional data. After installation, create a workspace with your own draft, add schools to My list, and use **Application action centre → Your focus for today**. See [release notes](../RELEASE_NOTES.md) for changes.

Before upgrading, stop the app and back up the complete data directory below. Keep the database, settings and encrypted AI settings together. Replace the application package while retaining the data directory; do not run two versions against the same profile.

- **Windows x64:** run `TrueDraft-Windows-x64.exe`. It installs for the current Windows user and opens TrueDraft. Later, use the desktop or Start menu shortcut.
- **Linux x64 / arm64:** extract the matching `.tar.gz` and run `./TrueDraft`. Node.js is bundled. Run `sh install.sh` once to add TrueDraft to the applications menu, and keep the extracted folder in place. A desktop with `xdg-open` is needed to open the browser automatically. Linux packages target glibc distributions such as Ubuntu 24.04. Stop with `./TrueDraft --stop`.
- **macOS:** unzip the package for Apple Silicon (`arm64`) or Intel (`x64`), then open `TrueDraft.app`. The downloadable bundle is ad-hoc signed and has no Apple notarization. The Windows installer has no publisher signature.

TrueDraft opens in your default browser and signs you into a profile on this device. The local server listens on `127.0.0.1`. Essays and planning work can be saved offline. Optional AI feedback requires a provider account, a connection to that provider, and consent in the app.

| System | Data directory |
| --- | --- |
| Windows | `%LOCALAPPDATA%\TrueDraft` |
| Linux | `$XDG_DATA_HOME/TrueDraft` or `~/.local/share/TrueDraft` |
| macOS | `~/Library/Application Support/TrueDraft` |

To back up a profile, stop TrueDraft and copy the data directory. Keep `truedraft.sqlite` and `settings.json` together. The latter contains the key needed to decrypt stored drafts. Stop from the Windows Start menu using **Stop TrueDraft**. On macOS, run `"/path/to/TrueDraft.app/Contents/MacOS/TrueDraft" --stop` in Terminal. Reinstalling uses the same data directory.

## Set up AI

For provider addresses, model selection, API keys and billing, see the [API connection guide](https://github.com/yangsy57272/TrueDraft/blob/main/docs/AI_CONNECTION.md) or the [简体中文指南](https://github.com/yangsy57272/TrueDraft/blob/main/docs/AI_CONNECTION.zh-CN.md).

1. Open **Settings → AI connection settings** or follow **Open AI settings** from your essay.
2. Choose **OpenAI API**, **Claude API**, **Local or LAN AI**, or **Other compatible service**. Use your provider's service address and API key. Select the no-key option if your local provider supports it.
3. Choose **Test and save**. When the model field is blank, TrueDraft looks up the models available to your account. It can select a suggested model for an official service or use the only model returned. If several options are available, choose one from the list. You can also enter a model name manually.
4. A successful test saves the connection. The test sends one example message and a cloud service may charge for it. Your draft or profile is only sent when you request analysis and consent.

The settings page shows the current service, model and saved-key status. The key is kept in the encrypted `ai-connection.enc` file, so the input stays blank after saving and the same device reuses the key after reopening. If you change only the model, leave the key field blank. If a new connection fails its test, the previous saved connection stays active.

When you change the service, model, or credentials, TrueDraft explains the change before asking for AI-processing consent on the next analysis. Turning AI off removes the saved key after confirmation. Local writing and planning remain available.

Existing `.env` settings still work until you save a connection in the UI. Saved UI settings take precedence, including AI off; no file editing or restart is needed. Hosted web deployments retain operator-managed AI settings; ordinary web users cannot replace the server’s provider or read its key.

For local AI, keep its service running and use a reachable address. OpenAI-compatible services must support Chat Completions with JSON-schema structured output; a model appearing in a model list alone does not establish compatibility.

## Build a package

Install the Node version in `.nvmrc` and run `npm ci --ignore-scripts`, then `npm run desktop:build` on the target operating system. The SQLite package supplies a native binary for each supported platform. Windows builds also require PowerShell 7 and NSIS. macOS builds use the bundled `codesign` and `ditto` tools. Outputs are under `dist/`. The Desktop packages GitHub workflow tests a clean install and verifies that a draft survives a restart before uploading the artifact.

Desktop startup applies schema migrations and refreshes the bundled public supplement catalog for existing profiles as well as new installations. Applicant drafts and profile records use the same data directory across upgrades.
