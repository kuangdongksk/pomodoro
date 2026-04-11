interface ProgressRingProps {
  /** 圆的半径 */
  radius: number;
  /** 圆的周长 */
  circumference: number;
  /** 背景颜色类名 */
  backgroundColor: string;
  /** 进度颜色类名 */
  progressColor: string;
  /** 进度百分比 (0-100) */
  progress: number;
  /** 线宽 */
  strokeWidth?: number;
  /** 是否显示玻璃滤镜效果 */
  enableGlassEffect?: boolean;
}

export const ProgressRing = ({
  radius,
  circumference,
  backgroundColor,
  progressColor,
  progress,
  strokeWidth = 5,
  enableGlassEffect = true,
}: ProgressRingProps) => {
  const strokeDashoffset = circumference - (circumference * progress) / 100;

  return (
    <svg
      className="w-full h-full timer-progress-ring"
      viewBox="0 0 100 100"
    >
      <defs>
        {/* 玻璃折射滤镜 */}
        {enableGlassEffect && (
          <filter
            id="glass-filter"
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="0.5"
              result="blur"
            />
            <feSpecularLighting
              in="blur"
              surfaceScale="2"
              specularConstant="1.5"
              specularExponent="20"
              lighting-color="white"
              result="specular"
            >
              <fePointLight x="50" y="50" z="30" />
            </feSpecularLighting>
            <feComposite
              in="specular"
              in2="SourceAlpha"
              operator="in"
              result="specular"
            />
            <feComposite
              in="SourceGraphic"
              in2="specular"
              operator="arithmetic"
              k1="0"
              k2="1"
              k3="1"
              k4="0"
            />
          </filter>
        )}

        {/* 高光渐变 */}
        {enableGlassEffect && (
          <linearGradient
            id="glass-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="white" stopOpacity="0.4" />
            <stop offset="50%" stopColor="white" stopOpacity="0.1" />
            <stop offset="100%" stopColor="white" stopOpacity="0.3" />
          </linearGradient>
        )}
      </defs>

      {/* 背景圆环 */}
      <circle
        className={`${backgroundColor} timer-progress-bg stroke-current`}
        strokeWidth={strokeWidth}
        cx="50"
        cy="50"
        r={radius}
        fill="transparent"
        opacity="0.3"
      />

      {/* 进度圆环 */}
      <circle
        className={`${progressColor} timer-progress-fill stroke-current transition-all duration-1000 ease-linear`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        cx="50"
        cy="50"
        r={radius}
        fill="transparent"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        transform="rotate(-90 50 50)"
        opacity="0.85"
        filter={enableGlassEffect ? "url(#glass-filter)" : undefined}
      />

      {/* 高光层 */}
      {enableGlassEffect && (
        <circle
          className="timer-progress-highlight"
          strokeWidth="2"
          strokeLinecap="round"
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          stroke="url(#glass-gradient)"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 50 50)"
          opacity="0.6"
          style={{
            transition: "stroke-dashoffset 1s ease-linear",
          }}
        />
      )}
    </svg>
  );
};
