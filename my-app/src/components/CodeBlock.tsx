import { useEffect, useState } from 'react';
import { highlight } from '../lib/shiki';
import { CopyButton } from './CopyButton';
import styles from './CodeBlock.module.css';

type Props = {
  lang: string;
  code: string;
  /** build 時先上色好的 HTML；有的話直接用，不在瀏覽器端再上色一次 */
  initialHtml?: string;
};

export function CodeBlock({ lang, code, initialHtml }: Props) {
  const [done, setDone] = useState<{ lang: string; code: string; html: string } | null>(null);

  useEffect(() => {
    if (initialHtml) return;
    let cancelled = false;
    highlight(code, lang)
      .then((html) => {
        if (!cancelled) setDone({ lang, code, html });
      })
      .catch((err) => {
        console.error('Shiki highlight failed:', err);
      });
    return () => {
      cancelled = true;
    };
  }, [lang, code, initialHtml]);

  // 換到另一篇時元件會被沿用：上一篇的結果不能拿來顯示
  const html = initialHtml ?? (done?.lang === lang && done.code === code ? done.html : '');

  return (
    <div className={styles.wrapper}>
      {lang !== 'text' && <span className={styles.langLabel}>{lang}</span>}
      <div className={styles.copyButtonSlot}>
        <CopyButton text={code} label="複製程式碼" />
      </div>
      {html ? (
        <div className={styles.codeBlock} dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className={styles.fallback}>
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
