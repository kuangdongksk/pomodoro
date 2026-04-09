import { cn } from "@/lib/utils";
import { HTMLAttributes, forwardRef } from "react";

export interface LiquidGlassProps extends HTMLAttributes<HTMLDivElement> {
  /** 玻璃强度: subtle(轻盈) | medium(适中) | strong(浓郁) */
  intensity?: "subtle" | "medium" | "strong";
  /** 是否添加边框高光 */
  bordered?: boolean;
  /** 圆角大小 */
  rounded?: "sm" | "md" | "lg" | "xl" | "2xl";
}

const intensityMap = {
  subtle: "liquid-glass-subtle",
  medium: "liquid-glass-medium",
  strong: "liquid-glass-strong",
} as const;

const roundedMap = {
  sm: "rounded-2xl",
  md: "rounded-[1.5rem]",
  lg: "rounded-[2rem]",
  xl: "rounded-[2.5rem]",
  "2xl": "rounded-[3rem]",
} as const;

const LiquidGlass = forwardRef<HTMLDivElement, LiquidGlassProps>(
  ({ className, intensity = "medium", bordered = true, rounded = "xl", children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "liquid-glass-wrapper",
          intensityMap[intensity],
          bordered && "liquid-glass-bordered",
          roundedMap[rounded],
          className
        )}
        {...props}
      >
        {/* 外层模糊层 */}
        <div className="liquid-glass-outer" />
        
        {/* 内容层 */}
        <div className="relative z-[4] w-full">
          {/* 顶部高光 */}
          <div className="liquid-glass-highlight" />
          
          {/* 内容 */}
          <div className="relative z-[5]">
            {children}
          </div>
          
          {/* 内阴影 */}
          <div className="liquid-glass-inner-shadow" />
        </div>
        
        {/* 覆盖层 */}
        <div className="liquid-glass-cover" />
        
        {/* 边缘光效 */}
        <div className="liquid-glass-sharp" />
        
        {/* 内部反光 */}
        <div className="liquid-glass-reflect" />
      </div>
    );
  }
);

LiquidGlass.displayName = "LiquidGlass";

export { LiquidGlass };
