import type { HighlighterCore, LanguageInput } from 'shiki/core';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

let highlighterPromise: Promise<HighlighterCore> | null = null;

const THEMES = {
  light: 'github-light',
  dark: 'github-dark',
} as const;

/** 只打包列出的語言，用到才下載；筆記要用新語言時在這裡加一行 */
const LANGUAGES: Record<string, () => LanguageInput> = {
  python: () => import('shiki/langs/python.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
  tsx: () => import('shiki/langs/tsx.mjs'),
  jsx: () => import('shiki/langs/jsx.mjs'),
  bash: () => import('shiki/langs/bash.mjs'),
  shell: () => import('shiki/langs/shell.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
  yaml: () => import('shiki/langs/yaml.mjs'),
  dockerfile: () => import('shiki/langs/dockerfile.mjs'),
};

const ALIASES: Record<string, string> = {
  py: 'python',
  js: 'javascript',
  ts: 'typescript',
  sh: 'bash',
  zsh: 'bash',
  md: 'markdown',
  yml: 'yaml',
  docker: 'dockerfile',
};

function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
      langs: [],
      engine: createJavaScriptRegexEngine(),
    });
  }
  return highlighterPromise;
}

/** 回傳上色後的 HTML；沒有列在 LANGUAGES 的語言當成純文字 */
export async function highlight(code: string, lang: string): Promise<string> {
  const highlighter = await getHighlighter();
  const name = ALIASES[lang] ?? lang;
  const supported = Object.prototype.hasOwnProperty.call(LANGUAGES, name);
  if (supported && !highlighter.getLoadedLanguages().includes(name)) {
    await highlighter.loadLanguage(LANGUAGES[name]());
  }
  return highlighter.codeToHtml(code, {
    lang: supported ? name : 'text',
    themes: THEMES,
    defaultColor: 'light',
  });
}
