# AGENTS.md

Joomla 5/6 **system plugin** (`system` / `codemirror_settings`) that restores CodeMirror 6 editor options.

## Wiring

- `codemirror_settings.xml` is both the manifest and the plugin config. The group/element names `system` / `codemirror_settings` are referenced in `services/provider.php`; renaming one without the other breaks discovery.
- `services/provider.php` registers the plugin through Joomla DI. The plugin class is `src/Extension/CodeMirrorSettings.php`; its namespace is declared in the manifest (`Joomla\Plugin\System\CodeMirrorSettings`).
- PHP subscribes only to `onBeforeCompileHead`: it registers CSS/JS through WebAssetManager and exposes params as `Joomla.getOptions('plg_system_codemirror_settings')`. Add new events to `getSubscribedEvents()`.
- Assets load on all admin pages; on the front end only for `com_content`, `com_users`, `com_config`, `com_categories`.
- The manifest installs `media/` to `media/plg_system_codemirror_settings`, which must match the hardcoded WebAssetManager paths.
- JS is a native ES module that imports CodeMirror 6 (`@codemirror/*`, `@lezer/highlight`) from Joomla's import map. Do not introduce a bundler or npm assets unless deliberately changing this design.
- JS finds `<joomla-editor-codemirror>` elements, reads `.instance` or `.jEditor.instance`, decorates each once (WeakSet), and rescans via MutationObserver plus a short polling loop for late/modal editors.

## Changing settings

- Each param needs matching updates in the XML `<field>`, JS `DEFAULTS` plus `params` usage, and both `language/en-GB` and `language/ru-RU` `.ini` files for labels/descriptions.
- Keep frontend JS resilient: `decorate()` failures are caught so the editor keeps working; do not let optional feature errors escape.
- Apply `.cmsg-editor` / scrollbar classes only after `dispatch()`: CodeMirror rewrites the element class list when theme styles are applied.
- CSS hooks are `cmsg-*` classes and `--cmsg-*` custom properties.

## Verify

- No automated checks exist. Package the repo root so `codemirror_settings.xml` is at the zip root, install/update through Joomla admin, then open an article/module editor:
  `zip -r /tmp/plg_system_codemirror_settings.zip . -x '.git/*' -x '*.zip'`
- Check the browser console for module-import errors and confirm the editor root has `cmsg-editor`; missing CodeMirror imports fail silently server-side.
