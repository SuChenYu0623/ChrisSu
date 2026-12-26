import { useState } from 'react';
import { TextArea } from '../../../components/TextArea';
import { ToolContainer } from '../ToolContainer';
import { tools } from '../../../data/tools';
import {
  diffCookies,
  parseCookies,
  type CookieDiffRow,
  type CookieDiffStatus,
} from '../../../lib/cookieDiff';
import styles from '../ToolsPage.module.css';

const TOOL = tools.find((t) => t.slug === 'cookie-diff')!;

const STATUS_LABEL: Record<CookieDiffStatus, string> = {
  added: '新增',
  removed: '消失',
  modified: '修改',
};

const PLACEHOLDER = 'sessionid=abc123; theme=dark';

export function CheckCookieDiff() {
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');
  const [rows, setRows] = useState<CookieDiffRow[] | null>(null);

  const check = () => {
    if (!before.trim() && !after.trim()) {
      setRows(null);
      return;
    }
    setRows(diffCookies(parseCookies(before), parseCookies(after)));
  };

  return (
    <ToolContainer title={TOOL.label} description={TOOL.description}>
      <div className={styles.content}>
        <div className={styles.row}>
          <div className={styles.cell}>
            <TextArea
              label="原本的 cookie"
              name="before"
              value={before}
              placeholder={PLACEHOLDER}
              onChange={(e) => {
                setBefore(e.target.value);
                setRows(null);
              }}
            />
          </div>
          <div className={styles.cell}>
            <TextArea
              label="新的 cookie"
              name="after"
              value={after}
              placeholder={PLACEHOLDER}
              onChange={(e) => {
                setAfter(e.target.value);
                setRows(null);
              }}
            />
          </div>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.btnPrimary} onClick={check}>
            檢查
          </button>
        </div>
        <p className={styles.status} aria-live="polite">
          {rows && (rows.length === 0 ? '兩組 cookie 相同' : `有 ${rows.length} 個 cookie 不同`)}
        </p>
        {rows && rows.length > 0 && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.colKey}>Cookie</th>
                <th className={styles.colValue}>原本的值</th>
                <th className={styles.colValue}>新的值</th>
                <th className={styles.colStatus}>狀態</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <td className={styles.colKey}>{row.key}</td>
                  <td className={styles.colValue}>{row.before}</td>
                  <td className={styles.colValue}>{row.after}</td>
                  <td className={styles.colStatus}>{STATUS_LABEL[row.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </ToolContainer>
  );
}
