import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { MarkdownArticle } from '../components/MarkdownArticle';
import { extractHeadings } from './extractHeadings';
import { prehighlight } from './prehighlight';

const md = [
  '# 題目',
  '',
  '```python',
  'def f(x):',
  '    return "a"',
  '```',
  '',
  '- 清單裡的區塊',
  '',
  '  ```yaml',
  '  name: ci',
  '  on: push',
  '  ```',
  '',
  '```',
  '沒有標語言',
  '```',
  '',
  '行內的 `code` 不算',
].join('\n');

const render = (codeHtml?: Record<string, string>) =>
  renderToString(
    <MemoryRouter>
      <MarkdownArticle text={md} headings={extractHeadings(md)} codeHtml={codeHtml} />
    </MemoryRouter>,
  );
const count = (html: string, part: string) => html.split(part).length - 1;

describe('build 時先把程式碼上色', () => {
  it('每個程式碼區塊都有上色的結果，行內的不算', async () => {
    const codeHtml = await prehighlight(md);
    expect(Object.keys(codeHtml)).toHaveLength(3);
    for (const html of Object.values(codeHtml)) expect(html).toContain('class="shiki');
  });

  it('渲染出來的 HTML 直接是上色後的版本', async () => {
    const html = render(await prehighlight(md));
    expect(count(html, 'class="shiki')).toBe(3);
    expect(count(html, '<pre')).toBe(3);
  });

  it('沒有預先上色的結果時，先顯示未上色的版本', () => {
    const html = render();
    expect(count(html, 'class="shiki')).toBe(0);
    expect(count(html, '<pre')).toBe(3);
  });

  it('對不上的區塊退回未上色的版本，不影響其他區塊', async () => {
    const codeHtml = await prehighlight(md);
    const [, ...rest] = Object.keys(codeHtml);
    const html = render(Object.fromEntries(rest.map((k) => [k, codeHtml[k]])));
    expect(count(html, 'class="shiki')).toBe(2);
    expect(count(html, '<pre')).toBe(3);
  });
});
