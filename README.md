# Joomla - CodeMirror Settings

A Joomla 5/6 system plugin that brings back the CodeMirror editor options Joomla dropped after moving from CodeMirror 5 to CodeMirror 6.

Joomla's CodeMirror 6 integration is intentionally minimal: no tab-size control, no font settings, no indent guides, no save shortcut. This plugin decorates every CodeMirror instance in the administrator with the options that used to be available out of the box. It works on the administrator side only and is a no-op on the front end.

## Features

- Tab size (2, 4 or 8 columns) and optional hard tabs
- Monospaced font stack, font size and line height
- Active line and selection-match colours
- Indent guides
- Bracket matching
- Auto-closing HTML tags
- Native, simple or overlay scrollbars
- `Ctrl`/`Cmd` + `S` submits the current edit form
- `Shift` + `Tab` re-indents / reformats the selected HTML
- Optional Monokai Dimmed dark theme, light editor otherwise

## Requirements

- Joomla 5.x or 6.x
- PHP 8.1+ (whatever the installed Joomla version requires)
- A browser with native ES module and import map support

No build step or npm dependencies: the plugin uses the CodeMirror 6 packages already shipped by Joomla through its import map.

## Installation

1. Package the repository root so `codemirror_settings.xml` sits at the zip root:

   ```bash
   zip -r /tmp/plg_system_codemirror_settings.zip . -x '.git/*' -x '*.zip'
   ```

2. In Joomla admin go to **System → Install → Extensions** and upload the zip.
3. Enable **System - CodeMirror Settings** under **System → Plugins**.
4. Open the plugin and adjust the options on the **Editor** and **Behaviour** tabs.

## Settings

| Option | Default | Description |
| --- | --- | --- |
| Tab size | 4 | Columns per indentation level |
| Indent with tabs | No | Insert a real tab character instead of spaces |
| Font | Consolas | Monospaced font stack |
| Font size | 16 px | Editor font size |
| Line height | 1.5 em | Editor line height |
| Dark theme (Monokai) | Yes | Monokai Dimmed scheme; off switches to a light editor |
| Active line colour | `#a4c2eb` | Background of the cursor line |
| Selection match colour | `#fa542f` | Highlight of other occurrences of the selected word |
| Indent guides | Yes | Vertical lines per indentation level |
| Bracket matching | Yes | Highlight the matching bracket |
| Auto-close tags | Yes | Insert the closing tag in HTML mode |
| Scrollbar style | Native | Native, simple or overlay scrollbars |
| Save with Ctrl/Cmd+S | Yes | Submits the edit form with the keyboard shortcut |

## License

MIT. See [LICENSE](LICENSE).
