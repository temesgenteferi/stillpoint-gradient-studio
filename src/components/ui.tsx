import type { ReactNode } from 'react';

/** A section of the settings rail. */
export function Group({ children }: { children: ReactNode }) {
  return <section className="grid gap-3 p-[18px] [&+&]:border-t [&+&]:border-line">{children}</section>;
}

export function Label({ children, htmlFor, value }: { children: ReactNode; htmlFor?: string; value?: string }) {
  const cls = 'flex items-center justify-between text-xs font-medium uppercase tracking-[0.06em] text-muted';
  const out = value != null && <output className="font-mono normal-case tracking-normal font-normal text-fg">{value}</output>;
  return htmlFor ? (
    <div className={cls}><label htmlFor={htmlFor}>{children}</label>{out}</div>
  ) : (
    <div className={cls}><span>{children}</span>{out}</div>
  );
}

interface SegOption<T extends string> { value: T; label: string }

/** Segmented control: one pressed button at a time. */
export function Seg<T extends string>({ options, value, onChange, label, className = '' }: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={`inline-flex gap-0.5 rounded-full border border-line bg-sunk p-[3px] ${className}`}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] ${on ? 'bg-panel text-fg shadow-[0_0_0_1px_var(--app-line)]' : 'text-muted'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Range({ id, min, max, value, onChange }: { id: string; min: number; max: number; value: number; onChange: (v: number) => void }) {
  return <input id={id} type="range" min={min} max={max} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} />;
}

export const fieldCls = 'h-[34px] w-full rounded-lg border border-line-strong bg-panel px-2.5';

export function Button({ children, onClick, variant = 'default', disabled }: {
  children: ReactNode;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'soft';
  disabled?: boolean;
}) {
  const look = {
    default: 'border-line-strong bg-panel hover:border-muted',
    primary: 'border-accent bg-accent text-accent-fg',
    soft: 'border-transparent bg-soft text-soft-fg',
  }[variant];
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`h-[38px] cursor-pointer rounded-full border px-4 text-[13.5px] font-medium disabled:cursor-default disabled:opacity-60 ${look}`}>
      {children}
    </button>
  );
}
