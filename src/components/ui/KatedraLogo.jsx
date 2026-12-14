export default function KatedraLogo({ size = 32, showText = true, subtitle = null }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="10" fill="#0F172A" />
        <path
          d="M12 10V30"
          stroke="#38BDF8"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M27 11L17 20L27 29"
          stroke="#F8FAFC"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="28" cy="20" r="2.2" fill="#38BDF8" />
      </svg>

      {showText && (
        <div className="flex flex-col">
          <span className="text-lg font-bold tracking-tight text-slate-900 leading-none">
            Katedra
          </span>
          {subtitle && (
            <span className="text-[11px] font-medium text-slate-500 mt-1 truncate max-w-[160px]">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}