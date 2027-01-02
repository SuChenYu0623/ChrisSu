import { describe, expect, test } from 'vitest';
import { highlight } from './shiki';

const colors = (html: string) => new Set(html.match(/color:#[0-9A-Fa-f]{6}/g));

describe('程式碼上色', () => {
  test.each([
    ['sql', "SELECT id, name FROM users WHERE name = 'a' LIMIT 10;"],
    ['yaml', 'services:\n  web:\n    image: "nginx:1.27"\n    ports: [80]'],
    ['yml', 'name: ci\non: push'],
    ['dockerfile', 'FROM node:24 AS build\nRUN npm ci\nCOPY . /app'],
    ['docker', 'FROM node:24\nRUN echo "hi"'],
    ['python', 'def f(x):\n    return "a" + str(x)'],
  ])('%s 有上色', async (lang, code) => {
    expect(colors(await highlight(code, lang)).size).toBeGreaterThan(1);
  });

  test('沒列到的語言當成純文字，只有一種顏色', async () => {
    expect(colors(await highlight('SELECT 1', 'cobol')).size).toBe(1);
  });
});
