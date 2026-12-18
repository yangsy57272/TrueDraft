import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const dataHome = process.env.XDG_DATA_HOME && path.isAbsolute(process.env.XDG_DATA_HOME)
  ? process.env.XDG_DATA_HOME : path.join(os.homedir(), '.local', 'share');
const applications = path.join(dataHome, 'applications');
const payload = path.join(import.meta.dirname, 'payload');
const essayEdition = fs.existsSync(path.join(payload, 'essay-edition'));
const name = essayEdition ? 'TrueDraft Essays' : 'TrueDraft';
// Desktop Entry Exec has its own escaping rules and does not invoke a shell.
const quote = value => '"' + value.replace(/[%]/g, '%%').replace(/[\\"$`]/g, character => '\\' + character) + '"';
const node = path.join(import.meta.dirname, 'payload', 'node');
const script = path.join(import.meta.dirname, 'payload', 'launch.mjs');
fs.mkdirSync(applications, { recursive: true });
fs.writeFileSync(path.join(applications, essayEdition ? 'TrueDraft-Essays.desktop' : 'TrueDraft.desktop'), [
  '[Desktop Entry]', 'Type=Application', `Name=${name}`,
  ...(essayEdition ? [`Icon=${path.join(payload, 'essay-icon.png')}`] : []),
  'Comment=College applications and essay workspace',
  `Exec=${quote(node)} ${quote(script)}`, 'Terminal=false', 'Categories=Education;', '',
].join('\n'), { mode: 0o644 });
console.log(`${name} is now in your applications menu. Keep this extracted folder in place.`);
