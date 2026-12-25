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
              onChange={(e) => setBefore(e.target.value)}
            />
          </div>
          <div className={styles.cell}>
            <TextArea
              label="新的 cookie"
              name="after"
              value={after}
              placeholder={PLACEHOLDER}
              onChange={(e) => setAfter(e.target.value)}
            />
          </div>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.btnPrimary} onClick={check}>
            檢查
          </button>
        </div>
        {rows?.length === 0 && <p className={styles.empty}>兩組 cookie 相同</p>}
        {rows && rows.length > 0 && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.col2}>Cookie</th>
                <th className={styles.col6}>原本的值</th>
                <th className={styles.col6}>新的值</th>
                <th className={styles.col4}>狀態</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <td className={styles.col2}>{row.key}</td>
                  <td className={styles.col6}>{row.before}</td>
                  <td className={styles.col6}>{row.after}</td>
                  <td className={styles.col4}>{STATUS_LABEL[row.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </ToolContainer>
  );
}
