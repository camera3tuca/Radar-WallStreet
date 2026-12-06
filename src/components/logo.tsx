import { cn } from "@/lib/cn";

export function ScienceBitLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 380 112"
      fill="none"
      aria-label="ScienceBit Computer"
      className={cn("h-7 w-auto shrink-0 select-none", className)}
    >
      {/* Line 1: Science (white #ffffff) + Bit (emerald brand green #10b981) */}
      <text
        x="190"
        y="64"
        textAnchor="middle"
        fontFamily="'Plus Jakarta Sans', 'Manrope', system-ui, sans-serif"
        fontSize="68"
        fontWeight="800"
        letterSpacing="-1.4"
      >
        <tspan fill="#ffffff">Science</tspan>
        <tspan fill="#10b981">Bit</tspan>
      </text>

      {/* Line 2: ─── C O M P U T E R ─── in the Radar Wall Street palette */}
      <line
        x1="18"
        y1="94"
        x2="86"
        y2="94"
        stroke="#10b981"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <text
        x="195"
        y="100"
        textAnchor="middle"
        fontFamily="'Plus Jakarta Sans', 'Manrope', system-ui, sans-serif"
        fontSize="16"
        fontWeight="800"
        letterSpacing="10"
        fill="#c7dbef"
      >
        COMPUTER
      </text>
      <line
        x1="294"
        y1="94"
        x2="362"
        y2="94"
        stroke="#10b981"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("inline-flex items-center gap-3 text-fg", className)}>
      <div className="size-11 shrink-0 overflow-hidden rounded-xl border border-border-2 bg-[#041122] shadow-sm">
        <img
          src="/src/assets/images/radarb3_bull_icon_1796425988491.jpg"
          alt="Radar Wall Street — Wall Street Bull & Real-Time Alerts"
          referrerPolicy="no-referrer"
          className="size-full scale-[1.16] object-cover"
        />
      </div>

      {compact ? (
        <div className="flex items-center gap-2.5 leading-none">
          <span className="text-base font-extrabold tracking-tight text-fg whitespace-nowrap">
            Radar <span className="text-brand">Wall Street</span>
          </span>
          <span className="h-4 w-px bg-border-2" />
          <ScienceBitLogo className="h-5" />
        </div>
      ) : (
        <div className="flex flex-col justify-center gap-0.5 leading-none">
          <span className="text-base font-extrabold tracking-tight text-fg whitespace-nowrap">
            Radar <span className="text-brand">Wall Street</span>
          </span>
          <ScienceBitLogo className="h-5 -ml-0.5" />
        </div>
      )}
    </div>
  );
}
