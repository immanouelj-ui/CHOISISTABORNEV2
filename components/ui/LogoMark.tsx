/** Face d'une prise Type 2, redessinée en vectoriel (l'ancienne image avait un fond gris). */
export default function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path d="M8 3h16c3.6 0 5.5 2.6 5.5 6.2C29.500 20 24.500 29.500 16 29.500S2.500 20 2.500 9.200C2.500 5.600 4.400 3 8 3Z" fill="#2358e6" />
      <g fill="#fff"><circle cx="12" cy="9" r="2" /><circle cx="20" cy="9" r="2" /><circle cx="8.500" cy="15" r="2.500" /><circle cx="16" cy="15" r="2.500" /><circle cx="23.500" cy="15" r="2.500" /><circle cx="12" cy="21.500" r="2.500" /><circle cx="20" cy="21.500" r="2.500" /></g>
    </svg>
  );
}
