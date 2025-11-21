import * as React from "react";

import { cn } from "@/lib/utils";

const badgeVariants = {
  default:
    "inline-flex items-center rounded-full border border-transparent bg-neutral-900 px-3 py-1 text-xs font-semibold text-white",
  outline:
    "inline-flex items-center rounded-full border border-neutral-300 bg-white px-3 py-1 text-xs font-semibold text-neutral-700",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof badgeVariants;
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants[variant], className)} {...props} />
  );
}

export { Badge };
