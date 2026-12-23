import { cn } from "@/lib/utils";

interface NumiMascotProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  badge?: boolean;
  mood?: "happy" | "wink" | "focus";
}

export function NumiMascot({
  className,
  size = "md",
  badge = false,
  mood = "happy",
}: NumiMascotProps) {
  const sizeClass = {
    sm: "h-9 w-9",
    md: "h-11 w-11",
    lg: "h-16 w-16",
  }[size];

  const svg = (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(badge ? "h-[76%] w-[76%]" : sizeClass, className)}
      aria-label="Mascote NUMI"
      role="img"
    >
      {/* Lavender swoosh behind */}
      <path
        d="M12 36C7 31 8 22 16 19C20 17.5 24 18 28 20"
        stroke="#C4B0F3"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Spark accent */}
      <path
        d="M48 14L50.5 10"
        stroke="#F6C453"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M52 19L56 17"
        stroke="#F6C453"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Mint geometric rounded body */}
      <path
        d="M32 11C35.8 11 39.2 13.4 41.3 17.2L50.6 34.4C54.3 41.2 49.4 49.5 41.6 49.5H22.4C14.6 49.5 9.7 41.2 13.4 34.4L22.7 17.2C24.8 13.4 28.2 11 32 11Z"
        fill="#6ECBA7"
      />
      {/* Subtle lower shadow */}
      <path
        d="M16 42.5C18.5 46.8 22.8 49.5 28 49.5H41.6C46.5 49.5 50.2 46.3 51.3 42.2C47.5 45.2 40.5 46.2 32 45.4C24.8 44.8 19.6 43.9 16 42.5Z"
        fill="#4CB48C"
        fillOpacity="0.45"
      />
      {/* Expression */}
      {mood === "focus" ? (
        <>
          <circle cx="26" cy="31" r="2.2" fill="#2E2344" />
          <circle cx="38" cy="31" r="2.2" fill="#2E2344" />
          <path
            d="M27.5 37.5C29 39.2 35 39.2 36.5 37.5"
            stroke="#2E2344"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M23.5 31.5C24.5 29.2 27.5 29.2 28.5 31.5"
            stroke="#2E2344"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {mood === "wink" ? (
            <circle cx="38" cy="30.8" r="2.2" fill="#2E2344" />
          ) : (
            <path
              d="M35.5 31.5C36.5 29.2 39.5 29.2 40.5 31.5"
              stroke="#2E2344"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          )}
          <path
            d="M28.5 36.5C30 38.8 34 38.8 35.5 36.5"
            stroke="#2E2344"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      )}
      {/* Lavender foreground embrace */}
      <path
        d="M14.5 34.5C15.5 39.5 20.5 41.5 25.5 39.8"
        stroke="#C4B0F3"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );

  if (!badge) {
    return svg;
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-mint/40 bg-mint-soft",
        sizeClass,
        className
      )}
    >
      {svg}
    </div>
  );
}
