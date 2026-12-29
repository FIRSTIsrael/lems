'use client';

import { RubricRadioIcon } from '../desktop/rubric-radio-icon';
import styles from './rubric-print.module.css';

export function RubricCheckBox({
  coreValues,
  checked = false
}: {
  coreValues?: boolean;
  checked?: boolean;
}) {
  if (coreValues) {
    return (
      <RubricRadioIcon
        checked={checked}
        isCoreValues
        sx={{ fontSize: '5.5mm', color: checked ? 'primary.dark' : 'inherit' }}
      />
    );
  }
  return (
    <svg className={styles.checkbox} viewBox="0 0 20 20" aria-hidden>
      <rect x="1" y="1" width="18" height="18" stroke="currentColor" fill="none" />
      {checked && <path d="M3 10 8 15 17 5" fill="none" stroke="#00447c" strokeWidth="3" />}
    </svg>
  );
}
