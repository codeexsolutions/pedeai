import { cn } from "@/lib/utils";

export function PedeAiMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#c0392b" />
      <path d="M16 26.5 L7 11.5 Q16 5.5 25 11.5 Z" fill="#f6d089" />
      <path
        d="M7 11.5 Q16 5.5 25 11.5 L23.3 14 Q16 9.2 8.7 14 Z"
        fill="#dba043"
      />
      <circle cx="13.6" cy="16.2" r="1.5" fill="#a8311f" />
      <circle cx="18.6" cy="17.6" r="1.5" fill="#a8311f" />
      <circle cx="15.4" cy="20.6" r="1.3" fill="#a8311f" />
    </svg>
  );
}

export function PedeAiLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <PedeAiMark />
      <span className="text-lg font-extrabold tracking-tight text-foreground">
        Pede<span className="text-primary">AI</span>
      </span>
    </div>
  );
}
