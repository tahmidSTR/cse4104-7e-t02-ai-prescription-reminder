import { useNavigate } from 'react-router-dom';
import { BackIcon, ChevronIcon } from './Icons.jsx';

/* ---------- layout ---------- */
// Page content area with comfortable side padding
export function Page({ children, className = '' }) {
  return <div className={`flex-1 px-5 pb-6 pt-3 ${className}`}>{children}</div>;
}

export function TopBar({ title, onBack, right }) {
  const nav = useNavigate();
  return (
    <div className="flex min-h-14 items-center gap-1 px-2 pt-2">
      <button onClick={onBack || (() => nav(-1))} aria-label="Go back"
        className="flex h-12 w-12 items-center justify-center rounded-full text-ink hover:bg-black/5">
        <BackIcon />
      </button>
      {title && <h1 className="flex-1 text-lg font-bold">{title}</h1>}
      {right}
    </div>
  );
}

export const H1 = ({ children, className = '' }) => <h1 className={`text-[28px] font-extrabold leading-tight ${className}`}>{children}</h1>;

/* ---------- buttons and inputs (min height 48 px, NFR-15) ---------- */
export function Button({ children, variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-brand text-white hover:bg-brand-dark',
    outline: 'border-2 border-brand bg-white text-brand hover:bg-brand/5',
    ghost: 'bg-transparent text-brand hover:bg-brand/5',
    white: 'bg-white text-brand',
    danger: 'bg-transparent text-bad hover:bg-bad/5',
    dangerOutline: 'border-2 border-bad bg-white text-bad',
  }[variant];
  return (
    <button {...props}
      className={`min-h-12 w-full rounded-xl px-4 py-3 text-base font-bold transition-colors ${styles} ${className}`}>
      {children}
    </button>
  );
}

export function Field({ label, hint, error, id, ...props }) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      <input id={id} {...props} aria-invalid={!!error}
        className={`min-h-12 w-full rounded-xl border-2 bg-white px-4 text-base placeholder:text-muted/70 ${error ? 'border-bad' : 'border-line focus:border-brand'}`} />
      {error ? <p className="mt-1 text-sm font-medium text-bad">{error}</p> : hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}

/* ---------- cards, pills, dose circles ---------- */
export const Card = ({ children, className = '', ...p }) =>
  <div {...p} className={`rounded-2xl border border-line bg-white p-4 ${className}`}>{children}</div>;

const PILL = {
  taken: 'bg-good-bg text-good', Taken: 'bg-good-bg text-good',
  due: 'bg-due-bg text-due', later: 'bg-line text-muted',
  missed: 'bg-bad-bg text-bad', skipped: 'bg-line text-ink/70',
  Active: 'bg-good-bg text-good', 'Needs review': 'bg-bad-bg text-bad', Finished: 'bg-line text-muted',
};
const PILL_TEXT = { taken: 'Taken', due: 'Due', later: 'Later', missed: 'Missed', skipped: 'Skipped' };
export const Pill = ({ status }) =>
  <span className={`rounded-full px-3 py-1 text-sm font-bold ${PILL[status] || PILL.later}`}>{PILL_TEXT[status] || status}</span>;

const CIRCLE = { morning: 'bg-morning', noon: 'bg-noon', night: 'bg-night' };
export function DoseCircle({ n, slot, label, size = 'h-11 w-11' }) {
  const zero = n === 0;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`${size} flex items-center justify-center rounded-full text-lg font-extrabold ${zero ? 'border-2 border-dashed border-night text-night' : `${CIRCLE[slot]} text-ink`}`}>
        {n}
      </div>
      {label && <span className="text-xs font-semibold text-muted">{label}</span>}
    </div>
  );
}

export function Stepper({ label, value, onChange, min = 0, max = 99, step = 1, display }) {
  const set = (v) => onChange(Math.min(max, Math.max(min, v)));
  return (
    <div className="flex min-h-14 items-center justify-between">
      <span className="text-base font-bold">{label}</span>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Decrease ${label}`} onClick={() => set(value - step)} disabled={value <= min}
          className="h-12 w-12 rounded-full bg-due-bg text-2xl font-bold text-due">−</button>
        <span className="min-w-14 text-center text-xl font-extrabold">{display ?? value}</span>
        <button type="button" aria-label={`Increase ${label}`} onClick={() => set(value + step)} disabled={value >= max}
          className="h-12 w-12 rounded-full bg-due-bg text-2xl font-bold text-due">+</button>
      </div>
    </div>
  );
}

export const Notice = ({ title, children, tone = 'caution' }) => (
  <div className={`rounded-xl border-2 p-3 ${tone === 'caution' ? 'border-caution-line bg-caution-bg' : 'border-bad/30 bg-bad-bg'}`}>
    {title && <p className="mb-0.5 font-bold">{title}</p>}
    <p className="text-[15px] leading-snug">{children}</p>
  </div>
);

export function Row({ title, subtitle, right, onClick, leading }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick}
      className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left">
      {leading}
      <div className="flex-1">
        <p className="font-bold">{title}</p>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {right}
      {onClick && !right && <ChevronIcon className="text-muted" />}
    </Tag>
  );
}

/* ---------- loading / error / empty (every screen that loads data, NFR-18) ---------- */
export const Loading = ({ text = 'Loading…' }) => (
  <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-muted">
    <div className="h-9 w-9 animate-spin rounded-full border-4 border-line border-t-brand" />
    <p>{text}</p>
  </div>
);
export const ErrorBox = ({ message, onRetry }) => (
  <div role="alert" className="my-6 rounded-2xl border-2 border-bad/30 bg-bad-bg p-4 text-center">
    <p className="mb-3 font-medium text-bad">{message}</p>
    {onRetry && <Button variant="outline" onClick={onRetry}>Try again</Button>}
  </div>
);
export const EmptyState = ({ title, text, action }) => (
  <div className="py-14 text-center">
    <p className="text-lg font-bold">{title}</p>
    <p className="mb-5 mt-1 text-muted">{text}</p>
    {action}
  </div>
);

// <Load state={useAsync(...)}>{(data) => ...}</Load>
export function Load({ state, children, empty }) {
  if (state.loading && !state.data) return <Loading />;
  if (state.error) return <ErrorBox message={state.error} onRetry={state.reload} />;
  if (empty && empty(state.data)) return empty(state.data);
  return children(state.data);
}

export function ConfirmDialog({ open, title, text, confirmText, onConfirm, onCancel, busy }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true">
      <div className="w-full max-w-[440px] rounded-2xl bg-white p-5">
        <h2 className="text-xl font-extrabold">{title}</h2>
        <p className="mb-5 mt-2 text-muted">{text}</p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel} disabled={busy}>Cancel</Button>
          <Button variant="dangerOutline" onClick={onConfirm} disabled={busy}>{busy ? 'Please wait…' : confirmText}</Button>
        </div>
      </div>
    </div>
  );
}
