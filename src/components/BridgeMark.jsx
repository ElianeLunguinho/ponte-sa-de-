export function BridgeMark({ className = "", small = false }) {
  return (
    <svg className={className} viewBox="0 0 52 42" role="img" aria-label="Ponte Saúde">
      <path d="M4 31h44M8 31V13m36 18V13M8 17c7-8 13-9 18-9s11 1 18 9M12 30c2-7 7-11 14-11s12 4 14 11M17 31V21m9 10V19m9 12V21" fill="none" stroke="currentColor" strokeWidth={small ? 2 : 2.4} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 36h46" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

