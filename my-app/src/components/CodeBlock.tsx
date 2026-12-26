import { useEffect, useState } from 'react';
import { highlight } from '../lib/shiki';
import { CopyButton } from './CopyButton';
import styles from './CodeBlock.module.css';

type Props = { lang: string; code: string };

export function CodeBlock({ lang, code }: Props) {
  const [html, setHtml] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    highlight(code, lang)
      .then((out) => {
        if (!cancelled) setHtml(out);
      })
      .catch((err) => {
        console.error('Shiki highlight failed:', err);
      });
    return () => {
      cancelled = true;
    };
  }, [lang, code]);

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
