const loaders = import.meta.glob<string>('./notes/**/*.md', { query: '?raw', import: 'default' });

/** 載入所有筆記原文，key 是 `<分類>/<slug>` */
export async function loadNoteTexts(): Promise<Record<string, string>> {
  const entries = await Promise.all(
    Object.entries(loaders).map(async ([path, load]) => {
      const key = path.replace(/^\.\/notes\//, '').replace(/\.md$/, '');
      return [key, await load()] as const;
    }),
  );
  return Object.fromEntries(entries);
}
