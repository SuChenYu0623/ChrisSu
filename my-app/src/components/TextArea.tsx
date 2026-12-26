import type { ChangeEvent } from 'react';
import { CopyButton } from './CopyButton';
import styles from './TextArea.module.css';

type TextAreaProps = {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
  readOnly?: boolean;
  onChange?: (e: ChangeEvent<HTMLTextAreaElement>) => void;
};

export function TextArea({ label, name, value, placeholder, readOnly, onChange }: TextAreaProps) {
  const id = `textarea-${name}`;

  return (
    <div className={styles.textArea}>
      <div className={styles.header}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        <CopyButton text={value} label={`複製${label}`} prominent />
      </div>
      <textarea
        id={id}
        className={styles.input}
        name={name}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        readOnly={readOnly}
        spellCheck={false}
      />
    </div>
  );
}
