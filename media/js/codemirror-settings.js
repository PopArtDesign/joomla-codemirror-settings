/**
 * CodeMirror Settings - restores the editor options Joomla 5/6 dropped
 * after the move to CodeMirror 6.
 *
 * The module is loaded on every page, but it only imports CodeMirror
 * packages (through Joomla's import map) when an editor is actually present.
 */

const DEFAULTS = {
  tabSize: '4',
  useTabs: '0',
  fontFamily: "Consolas, 'Courier New', monospace",
  fontSize: '16',
  lineHeight: '1.5',
  activeLineColor: '#a4c2eb',
  selectionMatchColor: '#fa542f',
  darkTheme: '1',
  indentGuides: '1',
  bracketMatching: '1',
  autoCloseTags: '1',
  scrollbarStyle: 'native',
  saveKey: '1',
};

const params = {
  ...DEFAULTS,
  ...((window.Joomla && Joomla.getOptions)
    ? (Joomla.getOptions('plg_system_codemirror_settings') || {})
    : {}),
};

/* --------------------------------------------------------------------------
 * Themes
 * ----------------------------------------------------------------------- */

const THEMES = {
  'monokai-dimmed': {
    dark: true,
    bg: '#1e1e1e',
    fg: '#c5c8c6',
    gutterBg: '#1e1e1e',
    gutterFg: '#808080',
    selection: '#676b71',
    cursor: '#c07020',
    activeLine: '#303030',
    bracketsLikeTags: true,
    tokens: {
      keyword: '#676867',
      string: '#9aa83a',
      number: '#6089b4',
      comment: '#9a9b99',
      tag: '#6089b4',
      attr: '#d0b344',
      type: '#676867',
      operator: '#d0b344',
      variable: '#c5c8c6',
      fn: '#ce6700',
      atom: '#9872a2',
      meta: '#9aa83a',
      punct: '#d0b344',
    },
  },
  default: {
    dark: false,
    bg: '#ffffff',
    fg: '#24292f',
    gutterBg: '#f6f8fa',
    gutterFg: '#6e7781',
    selection: '#c8e1ff',
    cursor: '#0969da',
    bracketsLikeTags: true,
    tokens: {
      keyword: '#cf222e',
      string: '#0a3069',
      number: '#0550ae',
      comment: '#6e7781',
      tag: '#116329',
      attr: '#0550ae',
      type: '#953800',
      operator: '#cf222e',
      variable: '#24292f',
      fn: '#8250df',
      atom: '#0550ae',
      meta: '#116329',
      punct: '#24292f',
    },
  },
};

/* --------------------------------------------------------------------------
 * Helpers
 * ----------------------------------------------------------------------- */

const hexToRgba = (hex, alpha) => {
  const clean = (hex || '').replace('#', '');

  if (clean.length !== 6) {
    return hex;
  }

  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const isEnabled = (value) => value === true || value === 1 || value === '1' || value === 'true';

/* --------------------------------------------------------------------------
 * CodeMirror bootstrap
 * ----------------------------------------------------------------------- */

let cm = null;

async function loadCodeMirror() {
  if (cm) {
    return cm;
  }

  const [state, view, language, html, commands] = await Promise.all([
    import('@codemirror/state'),
    import('@codemirror/view'),
    import('@codemirror/language'),
    import('@codemirror/lang-html').catch(() => null),
    import('@codemirror/commands').catch(() => null),
  ]);

  const highlight = await import('@lezer/highlight').catch(() => null);

  cm = { state, view, language, html, commands, highlight };

  return cm;
}

/* --------------------------------------------------------------------------
 * Theme builder
 * ----------------------------------------------------------------------- */

function buildTheme({ state, view, language, highlight }) {
  const palette = isEnabled(params.darkTheme) ? THEMES['monokai-dimmed'] : THEMES.default;
  const { EditorView } = view;
  const { HighlightStyle, syntaxHighlighting } = language;

  const activeLine = palette.activeLine || hexToRgba(params.activeLineColor, palette.dark ? 0.18 : 0.35);
  const matchColor = palette.matchColor || hexToRgba(params.selectionMatchColor, 0.35);

  const theme = EditorView.theme(
    {
      '&': {
        color: palette.fg,
        backgroundColor: palette.bg,
        fontSize: `${params.fontSize}px`,
        '--cmsg-step': `${params.tabSize}ch`,
        '--cmsg-guide-color': palette.dark ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.12)',
      },
      '.cm-content': {
        fontFamily: params.fontFamily,
        lineHeight: String(params.lineHeight),
        caretColor: palette.cursor,
      },
      '.cm-scroller': {
        fontFamily: params.fontFamily,
      },
      '.cm-gutters': {
        backgroundColor: palette.gutterBg,
        color: palette.gutterFg,
        border: 'none',
      },
      '.cm-activeLine': {
        backgroundColor: activeLine,
      },
      '.cm-activeLineGutter': {
        backgroundColor: activeLine,
        color: palette.fg,
      },
      '.cm-selectionBackground, ::selection': {
        backgroundColor: `${palette.selection} !important`,
      },
      '.cm-selectionMatch': {
        backgroundColor: matchColor,
      },
      '.cm-cursor, .cm-dropCursor': {
        borderLeftColor: palette.cursor,
      },
    },
    { dark: palette.dark }
  );

  const tokenRules = highlight
    ? [
        { tag: highlight.tags.keyword, color: palette.tokens.keyword },
        { tag: highlight.tags.operatorKeyword, color: palette.tokens.keyword },
        { tag: highlight.tags.modifier, color: palette.tokens.keyword },
        { tag: highlight.tags.string, color: palette.tokens.string },
        { tag: highlight.tags.special(highlight.tags.string), color: palette.tokens.string },
        { tag: highlight.tags.number, color: palette.tokens.number },
        { tag: highlight.tags.bool, color: palette.tokens.number },
        { tag: highlight.tags.null, color: palette.tokens.number },
        { tag: highlight.tags.comment, color: palette.tokens.comment },
        { tag: highlight.tags.lineComment, color: palette.tokens.comment },
        { tag: highlight.tags.blockComment, color: palette.tokens.comment },
        { tag: highlight.tags.atom, color: palette.tokens.atom },
        { tag: highlight.tags.character, color: palette.tokens.atom },
        { tag: highlight.tags.meta, color: palette.tokens.meta },
        { tag: highlight.tags.tagName, color: palette.tokens.tag },
        { tag: highlight.tags.attributeName, color: palette.tokens.attr },
        { tag: highlight.tags.typeName, color: palette.tokens.type },
        { tag: highlight.tags.className, color: palette.tokens.type },
        { tag: highlight.tags.operator, color: palette.tokens.operator },
        { tag: highlight.tags.punctuation, color: palette.tokens.punct || palette.fg },
        {
          tag: highlight.tags.angleBracket,
          color: palette.bracketsLikeTags ? palette.tokens.tag :  (palette.tokens.punct || palette.fg),
        },
        { tag: highlight.tags.propertyName, color: palette.fg },
        { tag: highlight.tags.variableName, color: palette.tokens.variable },
        { tag: highlight.tags.function(highlight.tags.variableName), color: palette.tokens.fn },
        { tag: highlight.tags.definition(highlight.tags.variableName), color: palette.tokens.fn },
        { tag: highlight.tags.heading, color: palette.tokens.keyword, fontWeight: 'bold' },
      ]
    : [];

  const extensions = [theme];

  if (tokenRules.length) {
    extensions.push(syntaxHighlighting(HighlightStyle.define(tokenRules)));
  }

  return extensions;
}

/* --------------------------------------------------------------------------
 * Indent guides
 * ----------------------------------------------------------------------- */

function buildIndentGuides({ view }) {
  const { Decoration, EditorView } = view;

  const cache = new Map();
  const tabSize = parseInt(params.tabSize, 10) || 2;

  const decorationFor = (columns) => {
    if (!cache.has(columns)) {
      cache.set(
        columns,
        Decoration.line({
          attributes: {
            class: 'cmsg-indent-guide',
            style: `--cmsg-indent:${columns}ch`,
          },
        })
      );
    }

    return cache.get(columns);
  };

  return EditorView.decorations.compute(['doc'], (state) => {
    const decorations = [];
    const { doc } = state;

    for (let number = 1; number <= doc.lines; number++) {
      const line = doc.line(number);
      const match = /^[ \t]+/.exec(line.text);

      if (!match) {
        continue;
      }

      const columns = match[0].replace(/\t/g, ' '.repeat(tabSize)).length;

      if (columns > 0) {
        decorations.push(decorationFor(columns).range(line.from));
      }
    }

    return Decoration.set(decorations, true);
  });
}

/* --------------------------------------------------------------------------
 * Bracket / tag matching: keep tag pairs, skip single < and > characters
 * ----------------------------------------------------------------------- */

function buildBracketMatching({ view, language }) {
  const { Decoration } = view;

  const renderMatch = (match, state) => {
    const text = state.sliceDoc(match.start.from, match.start.to);

    // A lone angle bracket is not interesting - it fires on every tag.
    if (text === '<' || text === '>') {
      return [];
    }

    const className = match.matched ? 'cm-matchingBracket' : 'cm-nonmatchingBracket';
    const mark = Decoration.mark({ class: className });
    const marks = [mark.range(match.start.from, match.start.to)];

    if (match.end) {
      marks.push(mark.range(match.end.from, match.end.to));
    }

    return marks;
  };

  return language.bracketMatching({ renderMatch });
}

/* --------------------------------------------------------------------------
 * HTML formatter (Shift+Tab on a selection)
 * ----------------------------------------------------------------------- */

const BLOCK_TAGS = new Set([
  'html', 'head', 'body', 'div', 'section', 'article', 'aside', 'header', 'footer',
  'nav', 'main', 'ul', 'ol', 'dl', 'table', 'thead', 'tbody', 'tfoot', 'tr',
  'form', 'fieldset', 'figure', 'details', 'blockquote', 'address',
  'pre', 'script', 'style', 'textarea',
  'video', 'audio', 'picture', 'canvas', 'iframe', 'svg',
]);

const TEXT_BLOCK_TAGS = new Set([
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'td', 'th', 'dt', 'dd',
  'figcaption', 'summary', 'legend', 'caption',
]);

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
  'meta', 'param', 'source', 'track', 'wbr',
]);

const RAW_TAGS = new Set(['pre', 'textarea', 'script', 'style']);

function tokenizeHtml(source) {
  const tokens = [];
  const length = source.length;
  let index = 0;

  while (index < length) {
    if (source.startsWith('<!--', index)) {
      const finish = source.indexOf('-->', index + 4);
      const stop = finish === -1 ? length : finish + 3;
      tokens.push({ type: 'comment', raw: source.slice(index, stop) });
      index = stop;
      continue;
    }

    if (source[index] === '<' && (source[index + 1] === '!' || source[index + 1] === '?')) {
      const finish = source.indexOf('>', index);
      const stop = finish === -1 ? length : finish + 1;
      tokens.push({ type: 'decl', raw: source.slice(index, stop) });
      index = stop;
      continue;
    }

    if (source[index] === '<' && /[a-zA-Z/]/.test(source[index + 1] || '')) {
      let cursor = index + 1;
      let quote = null;

      while (cursor < length) {
        const char = source[cursor];

        if (quote) {
          if (char === quote) {
            quote = null;
          }
        } else if (char === '"' || char === "'") {
          quote = char;
        } else if (char === '>') {
          break;
        }

        cursor++;
      }

      const raw = source.slice(index, Math.min(cursor + 1, length));
      const match = /^<\s*(\/?)\s*([a-zA-Z][\w:-]*)/.exec(raw);
      const closing = !!(match && match[1] === '/');

      tokens.push({
        type: closing ? 'close' : 'open',
        name: (match && match[2] || '').toLowerCase(),
        raw,
        selfClose: /\/\s*>$/.test(raw),
      });

      index = Math.min(cursor + 1, length);
      continue;
    }

    let next = source.indexOf('<', index);

    if (next === -1) {
      next = length;
    }

    tokens.push({ type: 'text', text: source.slice(index, next) });
    index = next;
  }

  return tokens;
}

function buildTree(tokens) {
  const root = { type: 'root', children: [] };
  const stack = [root];

  tokens.forEach((token) => {
    const parent = stack[stack.length - 1];

    if (token.type === 'close') {
      for (let depth = stack.length - 1; depth > 0; depth--) {
        if (stack[depth].name === token.name) {
          stack.length = depth;
          return;
        }
      }

      return;
    }

    if (token.type === 'open') {
      const node = { type: 'element', name: token.name, raw: token.raw.trim(), children: [], selfClose: token.selfClose };

      parent.children.push(node);

      if (RAW_TAGS.has(token.name)) {
        // Raw content is collected until the matching closing tag.
        node.rawContent = [];
        node.rawMode = true;
        stack.push(node);
        return;
      }

      if (!VOID_TAGS.has(token.name) && !token.selfClose) {
        stack.push(node);
      }

      return;
    }

    if (token.type === 'text' && parent.rawMode) {
      parent.rawContent.push(token.text);

      return;
    }

    parent.children.push(token);
  });

  return root;
}

const isBlockNode = (node) => node.type === 'element' && (BLOCK_TAGS.has(node.name) || TEXT_BLOCK_TAGS.has(node.name));

const hasBlockChild = (node) => node.children?.some((child) => isBlockNode(child) || hasBlockChild(child));

const isBlocky = (node) => {
  if (node.type !== 'element') {
    return false;
  }

  if (isBlockNode(node)) {
    return true;
  }

  // An inline element that wraps block content (typical card markup) behaves like a block.
  return hasBlockChild(node);
};

const normalizeText = (text) => text.replace(/\s+/g, ' ');

function inlineOf(node) {
  if (node.type === 'text') {
    return normalizeText(node.text);
  }

  if (node.type === 'comment' || node.type === 'decl') {
    return node.raw;
  }

  if (VOID_TAGS.has(node.name) || node.selfClose) {
    return node.raw;
  }

  const inner = node.children.map(inlineOf).join('');

  return node.raw + inner + '</' + node.name + '>';
}

function formatHtml(source, tabSize) {
  const unit = ' '.repeat(tabSize);
  const tree = buildTree(tokenizeHtml(source));
  const out = [];

  const pad = (depth) => unit.repeat(depth);

  const renderChildren = (node, depth) => {
    let buffer = '';

    const flush = () => {
      const text = buffer.replace(/\s+$/, '');

      if (text.trim() !== '') {
        out.push(pad(depth) + text.replace(/^\s+/, ''));
      }

      buffer = '';
    };

    // Blank lines in the source collapse to a single empty line so paragraph
    // spacing survives reformatting without piling up white space.
    const pushBlankLine = () => {
      flush();

      if (out.length && out[out.length - 1] !== '') {
        out.push('');
      }
    };

    node.children.forEach((child) => {
      if (child.type === 'text') {
        child.text.split(/\r?\n[ \t]*\r?\n/).forEach((part, index) => {
          if (index > 0) {
            pushBlankLine();
          }

          buffer += normalizeText(part);
        });

        return;
      }

      if (child.type === 'comment' || child.type === 'decl') {
        flush();
        out.push(pad(depth) + child.raw.trim());
        return;
      }

      if (isBlocky(child)) {
        flush();
        renderElement(child, depth);
        return;
      }

      buffer += inlineOf(child);
    });

    flush();
  };

  const renderElement = (node, depth) => {
    if (VOID_TAGS.has(node.name) || node.selfClose) {
      out.push(pad(depth) + node.raw);
      return;
    }

    if (node.rawMode) {
      out.push(pad(depth) + node.raw);
      const raw = (node.rawContent || []).join('').replace(/^\n+|\n+$/g, '');

      if (raw.trim() !== '') {
        raw.split('\n').forEach((line) => out.push(line));
      }

      out.push(pad(depth) + '</' + node.name + '>');
      return;
    }

    if (TEXT_BLOCK_TAGS.has(node.name) && !hasBlockChild(node)) {
      const inner = node.children.map(inlineOf).join('').trim();

      out.push(pad(depth) + node.raw + inner + '</' + node.name + '>');
      return;
    }

    out.push(pad(depth) + node.raw);
    renderChildren(node, depth + 1);
    out.push(pad(depth) + '</' + node.name + '>');
  };

  renderChildren(tree, 0);

  return out.join('\n');
}

/* --------------------------------------------------------------------------
 * Format on Shift+Tab
 * ----------------------------------------------------------------------- */

function indentString() {
  const tabSize = parseInt(params.tabSize, 10) || 4;

  return isEnabled(params.useTabs) ? '\t' : ' '.repeat(tabSize);
}

function buildFormatKeymap({ view, state, commands }) {
  const { keymap } = view;

  const insertIndent = (editorView) => {
    editorView.dispatch(editorView.state.replaceSelection(indentString()));

    return true;
  };

  return keymap.of([
    {
      key: 'Shift-Tab',
      run: (editorView) => {
        const { selection } = editorView.state;
        const range = selection.main;

        if (range.empty) {
          return commands && commands.indentLess ? commands.indentLess(editorView) : false;
        }

        const source = editorView.state.sliceDoc(range.from, range.to);
        const formatted = formatHtml(source, parseInt(params.tabSize, 10) || 4);

        if (!formatted || formatted === source) {
          return true;
        }

        editorView.dispatch({
          changes: { from: range.from, to: range.to, insert: formatted },
          selection: { anchor: range.from, head: range.from + formatted.length },
          scrollIntoView: true,
        });

        return true;
      },
    },
    {
      key: 'Tab',
      run: (editorView) => {
        if (!editorView.state.selection.main.empty) {
          return commands && commands.indentMore ? commands.indentMore(editorView) : false;
        }

        return insertIndent(editorView);
      },
    },
  ]);
}

/* --------------------------------------------------------------------------
 * Save shortcut
 * ----------------------------------------------------------------------- */

function buildSaveKeymap({ view }) {
  const { keymap } = view;

  const save = () => {
    const toolbarButton =
      document.querySelector('joomla-toolbar-button[task$=".save"]') ||
      document.querySelector('joomla-toolbar-button[task$=".apply"]') ||
      document.querySelector('#toolbar-save button') ||
      document.querySelector('#toolbar-apply button');

    if (toolbarButton) {
      toolbarButton.click();

      return true;
    }

    return false;
  };

  return keymap.of([
    {
      key: 'Mod-s',
      preventDefault: true,
      run: save,
    },
  ]);
}

/* --------------------------------------------------------------------------
 * Apply everything to one editor instance
 * ----------------------------------------------------------------------- */

async function decorate(editorView) {
  const modules = await loadCodeMirror();
  const { state, view, language } = modules;
  const { Prec, StateEffect } = state;

  const extensions = [];

  // Tab size and indentation
  const tabSize = parseInt(params.tabSize, 10) || 2;
  const useTabs = isEnabled(params.useTabs);

  extensions.push(state.EditorState.tabSize.of(tabSize));
  extensions.push(language.indentUnit.of(useTabs ? '\t' : ' '.repeat(tabSize)));

  // Appearance
  extensions.push(...buildTheme(modules));

  // Indent guides
  if (isEnabled(params.indentGuides)) {
    extensions.push(buildIndentGuides(modules));
  }

  // Bracket matching
  if (isEnabled(params.bracketMatching)) {
    extensions.push(buildBracketMatching(modules));
  }

  // Automatic closing tags (HTML modes)
  if (isEnabled(params.autoCloseTags) && modules.html && modules.html.autoCloseTags) {
    extensions.push(modules.html.autoCloseTags);
  }

  // Format selection with Shift+Tab
  extensions.push(buildFormatKeymap(modules));

  // Ctrl/Cmd + S
  if (isEnabled(params.saveKey)) {
    extensions.push(buildSaveKeymap(modules));
  }

  // Scrollbar style
  const scrollbar = ['simple', 'overlay'].includes(params.scrollbarStyle)
    ? params.scrollbarStyle
    : 'native';

  editorView.dispatch({
    effects: StateEffect.appendConfig.of(Prec.highest(extensions)),
  });

  // Classes are applied after the dispatch: CodeMirror rewrites the class list
  // of the editor element while it applies new theme styles.
  editorView.dom.classList.add('cmsg-editor', `cmsg-scroll-${scrollbar}`);
}

/* --------------------------------------------------------------------------
 * Watch for editors
 * ----------------------------------------------------------------------- */

const seen = new WeakSet();

function scan() {
  document.querySelectorAll('joomla-editor-codemirror').forEach((element) => {
    if (seen.has(element)) {
      return;
    }

    const instance = element.instance || (element.jEditor && element.jEditor.instance);

    if (!instance) {
      return;
    }

    seen.add(element);

    decorate(instance).catch((error) => {
      // Never break the editor because of this plugin.
      console.warn('[codemirror-settings]', error);
    });
  });
}

function start() {
  scan();

  const observer = new MutationObserver(() => scan());

  observer.observe(document.body, { childList: true, subtree: true });
}

function boot() {
  start();

  // Editors may be created after the initial scan (modals, dynamic fields).
  let ticks = 0;
  const timer = setInterval(() => {
    scan();

    if (++ticks > 40) {
      clearInterval(timer);
    }
  }, 400);

  document.addEventListener('DOMContentLoaded', scan, { once: true });
  window.addEventListener('load', scan, { once: true });
}

boot();
