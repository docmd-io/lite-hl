/**
 * lite-hl: Universal Heuristic Syntax Highlighter
 * Tokenizes generic programming code without relying on heavy language-specific grammars.
 */

const ESCAPE_TEST_RE = /[&<>"']/;
const ESCAPE_REPLACE_RE = /[&<>"']/g;
const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;',
};

function escapeHtml(str: string): string {
  return ESCAPE_TEST_RE.test(str)
    ? str.replace(ESCAPE_REPLACE_RE, (ch) => ESCAPE_MAP[ch])
    : str;
}

const COMMON_KEYWORDS = Array.from(new Set([
  'return', 'if', 'else', 'while', 'for', 'do', 'break', 'continue', 'switch', 'case', 'default',
  'try', 'catch', 'finally', 'throw', 'class', 'function', 'var', 'let', 'const', 'import', 'export', 'from',
  'public', 'private', 'protected', 'static', 'extends', 'implements', 'new', 'this', 'super',
  'typeof', 'instanceof', 'in', 'of', 'yield', 'await', 'async', 'interface', 'type', 'enum',
  'void', 'undefined', 'def', 'pass',
  'match', 'with', 'as', 'struct', 'func', 'go', 'chan', 'defer', 'select', 'fallthrough',
  'namespace', 'using', 'pkg', 'mod', 'require', 'fn', 'pub', 'mut', 'impl', 'loop', 'unsafe',
  'trait', 'where', 'macro_rules', 'use', 'int', 'float', 'double', 'char', 'bool',
  // Shell utilities: keeps robust Bash/Shell coverage
  'bash', 'sh', 'sudo', 'grep', 'sed', 'awk', 'ls', 'cd', 'cp', 'mv', 'rm', 'mkdir', 'chmod', 'chown',
  'git', 'pnpm', 'npm', 'yarn', 'node', 'curl', 'wget', 'echo', 'printf', 'cat', 'find', 'xargs',
  'alias', 'set', 'unset', 'read', 'source', 'which', 'whoami', 'id', 'groups',
  'ps', 'top', 'kill', 'df', 'du', 'free', 'uname', 'hostname', 'ip', 'ping', 'ssh', 'scp', 'rsync',
  'tar', 'gzip', 'gunzip', 'zip', 'unzip', 'systemctl', 'journalctl', 'docker', 'kubectl',
  'apt', 'yum', 'brew', 'cargo',
])).join('|');

const PLAIN_TEXT_LANGUAGES = new Set([
  'plaintext', 'text', 'txt', 'none', 'raw', 'nohighlight', 'no-highlight',
]);

const MARKDOWN_LANGUAGES = new Set([
  'markdown', 'md', 'mkd', 'mdx',
]);

const LITERALS = ['true', 'false', 'null', 'None', 'True', 'False', 'nil'].join('|');

/**
 * Positional capture groups avoid V8 allocating a `match.groups` dictionary object
 * on every single token across large documentation sites.
 *
 * Markdown group indices (1..9):
 *   1: comment, 2: section, 3: code, 4: quote, 5: bullet, 6: strong, 7: emphasis, 8: link, 9: tag
 */
const MARKDOWN_PATTERN =
  '(<!--[\\s\\S]*?-->)' +
  '|(^#{1,6}[ \\t][^\\r\\n]*)' +
  '|(```[\\s\\S]*?```|`[^`\\r\\n]+`)' +
  '|(^[ \\t]*>[ \\t]?[^\\r\\n]*)' +
  '|(^[ \\t]*(?:[-*+]|\\d+\\.)[ \\t])' +
  '|(\\*\\*[^*\\r\\n]+\\*\\*|__[^_\\r\\n]+__)' +
  '|(\\*[^*\\r\\n]+\\*|_[^_\\r\\n]+_)' +
  '|(\\[[^\\]\\r\\n]+\\]\\([^)\\r\\n]+\\))' +
  '|(<\\/?[a-zA-Z0-9_-]+(?:\\s[^<>\\r\\n]*)?>)';

const MD_RAW_CLASSES = [
  '',
  'comment',
  'section',
  'code',
  'quote',
  'bullet',
  'strong',
  'emphasis',
  'link',
  'tag',
];

const MD_HLJS_CLASSES = MD_RAW_CLASSES.map((c) => (c ? `hljs-${c}` : ''));

/**
 * Universal code group indices (1..9):
 *   1: comment, 2: string, 3: number, 4: literal, 5: keyword, 6: variable, 7: function, 8: property, 9: operator
 */
const UNIVERSAL_PATTERN =
  '(\\/\\/[^\\r\\n]*|\\/\\*[\\s\\S]*?\\*\\/|#[^\\r\\n]*|<!--[\\s\\S]*?-->)' +
  '|("(?:\\\\[\\s\\S]|[^"\\\\\\r\\n])*"|\'(?:\\\\[\\s\\S]|[^\'\\\\\\r\\n])*\'|`(?:\\\\[\\s\\S]|[^`\\\\])*`)' +
  '|(\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b|\\b0x[a-fA-F0-9]+\\b)' +
  `|(\\b(?:${LITERALS})\\b)` +
  `|(\\b(?:${COMMON_KEYWORDS})\\b)` +
  '|(\\$[a-zA-Z0-9_$]+|\\$\\{[a-zA-Z0-9_$]+\\})' +
  '|([a-zA-Z_$][a-zA-Z0-9_$]*(?=\\s*\\())' +
  '|((?<=\\.)[a-zA-Z_$][a-zA-Z0-9_$]*)' +
  '|([=+\\-*\\/%&|<>!^~?:]+)';

const UNIV_RAW_CLASSES = [
  '',
  'comment',
  'string',
  'number',
  'literal',
  'keyword',
  'variable',
  'function',
  'property',
  'operator',
];

const UNIV_HLJS_CLASSES = [
  '',
  'hljs-comment',
  'hljs-string',
  'hljs-number',
  'hljs-literal',
  'hljs-keyword',
  'hljs-variable',
  'hljs-title function_',
  'hljs-attr',
  'hljs-operator',
];

// Token groups guaranteed by regex to never contain HTML metacharacters [&<>"']
const UNIV_SAFE_GROUPS = [false, false, false, true, true, true, true, true, true, false];
const MD_SAFE_GROUPS = [false, false, false, false, false, true, false, false, false, false];

const DEFAULT_MAX_LENGTH = 250_000;

export interface HighlightOptions {
  /**
   * Target language for heuristic tokenization or bypass.
   */
  language?: string;
  /**
   * Mimic `highlight.js` class names to maintain compatibility with existing themes.
   */
  mimicHljs?: boolean;
  /**
   * Maximum input character length before falling back to escaped plaintext (protects against giant minified bundles).
   * Default: 250_000
   */
  maxLength?: number;
}

export function highlight(code: string, options: HighlightOptions = {}): { value: string; language: string } {
  const rawLang = options.language ? String(options.language).trim() : '';
  if (typeof code !== 'string' || code.length === 0) {
    return { value: '', language: rawLang || 'plaintext' };
  }

  const langKey = rawLang.toLowerCase();
  const maxLen = options.maxLength ?? DEFAULT_MAX_LENGTH;

  // 1. Plaintext bypass or oversized minified bundle guard: return securely escaped text with zero span tags
  if ((langKey && PLAIN_TEXT_LANGUAGES.has(langKey)) || code.length > maxLen) {
    return {
      value: escapeHtml(code),
      language: rawLang || 'plaintext',
    };
  }

  const isHljs = options.mimicHljs !== false;
  const isMarkdown = Boolean(langKey && MARKDOWN_LANGUAGES.has(langKey));

  // Fresh RegExp state per call avoids shared `lastIndex` re-entrancy hazards
  const activeRegex = new RegExp(
    isMarkdown ? MARKDOWN_PATTERN : UNIVERSAL_PATTERN,
    isMarkdown ? 'gm' : 'g'
  );
  const classTable = isMarkdown
    ? (isHljs ? MD_HLJS_CLASSES : MD_RAW_CLASSES)
    : (isHljs ? UNIV_HLJS_CLASSES : UNIV_RAW_CLASSES);
  const safeTable = isMarkdown ? MD_SAFE_GROUPS : UNIV_SAFE_GROUPS;

  const chunks: string[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = activeRegex.exec(code)) !== null) {
    const start = match.index;
    const text = match[0];

    if (start > lastIndex) {
      chunks.push(escapeHtml(code.slice(lastIndex, start)));
    }
    lastIndex = start + text.length;

    let groupIdx = 1;
    while (groupIdx <= 9 && match[groupIdx] === undefined) {
      groupIdx++;
    }

    const className = classTable[groupIdx] || (isHljs ? 'hljs-keyword' : 'keyword');
    const escapedText = safeTable[groupIdx] ? text : escapeHtml(text);
    chunks.push(`<span class="${className}">${escapedText}</span>`);
  }

  if (lastIndex === 0) {
    return {
      value: escapeHtml(code),
      language: rawLang || 'plaintext',
    };
  }

  if (lastIndex < code.length) {
    chunks.push(escapeHtml(code.slice(lastIndex)));
  }

  return {
    value: chunks.join(''),
    language: rawLang || 'plaintext',
  };
}

export default {
  highlight,
  getLanguage: () => true,
};