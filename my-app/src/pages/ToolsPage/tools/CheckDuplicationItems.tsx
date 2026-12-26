import { useState } from 'react';
import { TextArea } from '../../../components/TextArea';
import { ToolContainer } from '../ToolContainer';
import { tools } from '../../../data/tools';
import { countWithoutKey, parseArrayInput, splitDuplicates } from '../../../lib/findDuplicates';
import styles from '../ToolsPage.module.css';

type Result = { repeated: unknown[]; unique: unknown[]; withoutKey: number };

const TOOL = tools.find((t) => t.slug === 'duplication-check')!;

const format = (items: unknown[] | undefined): string =>
  items ? JSON.stringify(items, null, 2) : '';

export function CheckDuplicationItems() {
  const [code, setCode] = useState('');
  const [key, setKey] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 輸入改了就清掉舊結果，避免畫面上的結果對不上輸入
  const clear = () => {
    setResult(null);
    setError(null);
  };

  const check = () => {
    setResult(null);
    setError(null);
    if (!code.trim()) return;
    try {
      const items = parseArrayInput(code);
      const k = key.trim();
      setResult({ ...splitDuplicates(items, k), withoutKey: countWithoutKey(items, k) });
    } catch (err) {
      setError(`無法解析：${err instanceof Error ? err.message : String(err)}`);
    }
  };

  return (
    <ToolContainer title={TOOL.label} description={TOOL.description}>
      <div className={styles.content}>
        <div className={styles.row}>
          <div className={styles.cell}>
            <TextArea
              label="輸入陣列"
              name="code"
              value={code}
              placeholder="[{ id: 1, name: 'a' }, { id: 1, name: 'b' }]"
              onChange={(e) => {
                setCode(e.target.value);
                clear();
              }}
            />
          </div>
          <div className={styles.cellStack}>
            <TextArea
              label="重複的項目"
              name="repeated"
              value={format(result?.repeated)}
              readOnly
            />
            <TextArea label="不重複的項目" name="unique" value={format(result?.unique)} readOnly />
          </div>
        </div>
        <div className={styles.actions}>
          <label className={styles.actionsLabel} htmlFor="duplication-key">
            比對的 key（選填，可用 a.id 指定巢狀欄位）
          </label>
          <input
            id="duplication-key"
            className={styles.input}
            type="text"
            name="key"
            value={key}
            onChange={(e) => {
              setKey(e.target.value);
              clear();
            }}
            placeholder="id"
          />
          <button type="button" className={styles.btnPrimary} onClick={check}>
            檢查
          </button>
        </div>
        <p className={styles.status} aria-live="polite">
          {result &&
            `重複 ${result.repeated.length} 筆、不重複 ${result.unique.length} 筆` +
              (result.withoutKey > 0
                ? `；其中 ${result.withoutKey} 筆沒有「${key.trim()}」，未參與比對`
                : '')}
        </p>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </div>
    </ToolContainer>
  );
}
