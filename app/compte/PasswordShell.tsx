import type { ReactNode } from "react";

export const fieldClass =
  "w-full rounded-xl border border-line bg-ink px-4 py-3 text-paper outline-none transition focus:border-charge";
export const errorClass = "rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-700";

export default function PasswordShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 text-paper">
      <div className="mx-auto flex max-w-content flex-col items-center">
        <div className="mb-10 max-w-2xl text-center">
          <h1 className="font-display text-display-3 font-semibold">{title}</h1>
          <p className="mt-4 text-paper/60">{intro}</p>
        </div>
        <div className="w-full max-w-lg rounded-2xl border border-line bg-ink-soft p-8 shadow-xl">{children}</div>
      </div>
    </div>
  );
}
