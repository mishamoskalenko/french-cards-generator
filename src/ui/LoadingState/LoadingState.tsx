import styles from "./LoadingState.module.css";

export interface LoadingStateProps {
  label: string;
}

export function LoadingState({ label }: LoadingStateProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <progress aria-label={label} className={styles.spinner} />
        <p className={styles.label}>{label}</p>
      </div>
    </div>
  );
}
