import * as React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline";
}

const baseClasses = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none";

export function Button({ className = "", variant = "default", ...props }: ButtonProps) {
  const variantClasses = variant === "outline"
    ? "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50"
    : "bg-[#2b7fff] text-white hover:bg-[#2469d6]";

  return <button className={`${baseClasses} ${variantClasses} ${className}`.trim()} {...props} />;
}
