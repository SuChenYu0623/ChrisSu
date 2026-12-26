import { useState } from 'react';
import styles from './CopyButton.module.css';

type Props = {
  text: string;
  /** 給螢幕報讀用的完整名稱，例如「複製程式碼」；畫面上仍顯示「複製」 */
  label: string;
  /** 複製是主要操作時不淡化 */
  prominent?: boolean;
};

type Status = 'idle' | 'copied' | 'failed';

const STATUS_TEXT: Record<Status, string> = {
  idle: '複製',
  copied: '已複製 ✓',
  failed: '複製失敗',
};

export function CopyButton({ text, label, prominent }: Props) {
  const [status, setStatus] = useState<Status>('idle');

  const handleClick = async () => {
    let next: Status = 'copied';
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Clipboard copy failed:', err);
      next = 'failed';
    }
    setStatus(next);
    window.setTimeout(() => setStatus('idle'), 2000);
  };

  const className = [
    styles.button,
    prominent && styles.prominent,
    status === 'copied' && styles.copied,
    status === 'failed' && styles.failed,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      disabled={!text}
      aria-label={status === 'idle' ? label : undefined}
    >
      <span aria-live="polite">{STATUS_TEXT[status]}</span>
    </button>
  );
}
