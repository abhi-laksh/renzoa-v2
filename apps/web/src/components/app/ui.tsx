"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

// Shared primitives for the authenticated app surface (plain Tailwind, no component lib).

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c89a6a] disabled:cursor-not-allowed disabled:opacity-50";

const buttonVariants = {
  primary: "bg-[#5a3825] text-[#f5ecdc] hover:bg-[#4a2e1e]",
  secondary: "border border-[#5a3825]/20 bg-white text-[#2a1a10] hover:bg-[#fbf6ea]",
  danger: "bg-red-700 text-white hover:bg-red-800",
  ghost: "text-[#2a1a10]/70 hover:bg-[#5a3825]/5 hover:text-[#2a1a10]",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

export function buttonClass(variant: ButtonVariant = "primary", className?: string) {
  return cn(buttonBase, buttonVariants[variant], className);
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}

export function LinkButton({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-serif text-3xl tracking-tight text-[#2a1a10]">{title}</h1>
        {description ? <p className="mt-1 text-sm text-[#2a1a10]/60">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-xl border border-[#5a3825]/10 bg-white p-5 shadow-sm", className)}
      {...props}
    />
  );
}

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-[#5a3825]/25 bg-white/60 px-6 py-14 text-center">
      <p className="text-sm text-[#2a1a10]/70">{message}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="py-14 text-center text-sm text-[#2a1a10]/50" role="status">
      {label}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
      {message}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-[#2a1a10]">
        {label}
        {required ? <span className="ml-0.5 text-red-700">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-red-700">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#2a1a10]/50">{hint}</p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "block w-full rounded-lg border border-[#5a3825]/20 bg-white px-3 py-2 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/35 focus:border-[#5a3825]/50 focus:outline-none focus:ring-2 focus:ring-[#c89a6a]/40";

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-[#5a3825]/10 px-2.5 py-0.5 text-xs font-medium text-[#5a3825]",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="mb-4 inline-block text-sm text-[#2a1a10]/60 hover:text-[#2a1a10]">
      ← {label}
    </Link>
  );
}
