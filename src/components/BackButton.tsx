"use client";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

export default function BackButton({
  fallback,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  fallback: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}) {
  const router = useRouter();
  const go = () => {
    if (window.history.length > 1) router.back();
    else router.push(fallback);
  };
  return (
    <button type="button" onClick={go} aria-label={ariaLabel} className={className}>
      {children}
    </button>
  );
}
