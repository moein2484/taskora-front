export default function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-xl font-extrabold">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#2b55d9" />
        <path d="M8 10.5h16M16 10.5V23" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
      </svg>
      <span dir="ltr">Taskora</span>
    </span>
  );
}
