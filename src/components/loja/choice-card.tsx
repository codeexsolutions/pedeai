"use client";

import { cn } from "@/lib/utils";

export function ChoiceCard({
  selected,
  onClick,
  title,
  subtitle,
  disabled,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all disabled:cursor-not-allowed disabled:opacity-40",
        selected
          ? "border-primary bg-primary/10 font-semibold text-foreground ring-1 ring-primary"
          : "border-border bg-background text-foreground hover:border-primary/50",
        className,
      )}
    >
      <span>{title}</span>
      {subtitle && (
        <span className={cn("shrink-0 text-xs", selected ? "text-primary" : "text-muted-foreground")}>
          {subtitle}
        </span>
      )}
    </button>
  );
}
