// Brand wordmark. Single source of truth — never re-author the lockup.
import Link from "next/link";
import { brand } from "@/components/landing/content";

export function Wordmark({
  href = "/",
  size = "md",
  className,
}: {
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const cls = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-xl";
  return (
    <Link
      href={href}
      className={`inline-flex items-baseline gap-1 cursor-pointer text-fg ${className ?? ""}`}
    >
      <span className={`font-display ${cls} leading-none tracking-[-0.01em]`}>
        {brand.name}
      </span>
      <span className="size-1 rounded-full bg-primary" aria-hidden />
    </Link>
  );
}
