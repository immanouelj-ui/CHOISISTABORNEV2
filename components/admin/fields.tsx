import type { ReactNode } from "react";

const input = "w-full rounded-xl border border-line bg-ink px-4 py-3 text-base text-paper outline-none focus:border-charge";

function Label({ text, hint, children, className = "" }: { text: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm text-paper/70">{text}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-paper/60">{hint}</span>}
    </label>
  );
}

type Base = { name: string; label: string; hint?: string; required?: boolean; className?: string };

export function Field({ name, label, hint, className, value = "", ...rest }: Base & { value?: string; placeholder?: string }) {
  return <Label text={label} hint={hint} className={className}><input name={name} defaultValue={value} className={input} {...rest} /></Label>;
}
export function NumberField({ name, label, hint, className, value = "", step = "1", ...rest }: Base & { value?: string | number; step?: string; min?: string }) {
  return <Label text={label} hint={hint} className={className}><input type="number" inputMode={step === "1" ? "numeric" : "decimal"} min="0" name={name} defaultValue={value} step={step} className={input} {...rest} /></Label>;
}
export function TextArea({ name, label, hint, className, value = "", rows = 4, ...rest }: Base & { value?: string; rows?: number }) {
  return <Label text={label} hint={hint} className={className}><textarea name={name} defaultValue={value} rows={rows} className={input} {...rest} /></Label>;
}
export function Select({ name, label, hint, className, value, options, placeholder, ...rest }: Base & { value?: string; options: string[][]; placeholder?: string }) {
  return (
    <Label text={label} hint={hint} className={className}>
      <select name={name} defaultValue={value ?? (placeholder ? "" : options[0]?.[0])} className={input} {...rest}>
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </Label>
  );
}
export function Check({ name, label, checked = false }: { name: string; label: string; checked?: boolean }) {
  return <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name={name} value="true" defaultChecked={checked} className="h-5 w-5 accent-charge" />{label}</label>;
}
export function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      {hint && <p className="mt-1 text-sm text-paper/60">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}
