import * as React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "level1" | "level2" | "level3" | "level4";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", size = "md", ...props }, ref) => {
    let baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-purple disabled:pointer-events-none disabled:opacity-50";
    
    let variantStyles = "";
    switch (variant) {
      case "primary":
        variantStyles = "bg-neon-purple text-white hover:bg-neon-purple-hover shadow-[0_0_15px_rgba(157,0,255,0.3)] hover:shadow-[0_0_20px_rgba(157,0,255,0.5)]";
        break;
      case "secondary":
        variantStyles = "bg-card text-foreground hover:bg-border";
        break;
      case "outline":
        variantStyles = "border border-neon-purple text-neon-purple hover:bg-neon-purple-dim";
        break;
      case "ghost":
        variantStyles = "hover:bg-card hover:text-foreground";
        break;
      case "level1":
        variantStyles = "bg-level-1 text-white hover:brightness-110 shadow-[0_0_10px_rgba(239,68,68,0.3)]";
        break;
      case "level2":
        variantStyles = "bg-level-2 text-white hover:brightness-110 shadow-[0_0_10px_rgba(249,115,22,0.3)]";
        break;
      case "level3":
        variantStyles = "bg-level-3 text-white hover:brightness-110 shadow-[0_0_10px_rgba(59,130,246,0.3)]";
        break;
      case "level4":
        variantStyles = "bg-level-4 text-white hover:brightness-110 shadow-[0_0_10px_rgba(34,197,94,0.3)]";
        break;
    }

    let sizeStyles = "";
    switch (size) {
      case "sm":
        sizeStyles = "h-9 px-3 text-sm";
        break;
      case "md":
        sizeStyles = "h-11 px-6 text-base";
        break;
      case "lg":
        sizeStyles = "h-14 px-8 text-lg";
        break;
    }

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variantStyles} ${sizeStyles} ${className}`}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
