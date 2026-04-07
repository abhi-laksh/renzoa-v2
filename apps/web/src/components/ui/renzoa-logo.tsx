import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

export interface LogoProps extends Omit<
  React.ComponentProps<typeof Image>,
  "src" | "alt"
> {
  href?: string;
  collapse?: boolean;
  containerClassName?: string;
}

export function RenzoaLogo({
  href = "/",
  collapse = false,
  className,
  containerClassName,
  ...props
}: LogoProps) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center", containerClassName)}
    >
      <span
        className={cn(
          "font-mediun text-xl font-logo text-primary",
          className,
          !collapse && "w-0 opacity-0",
        )}
      >
        R
      </span>
      <Image
        width={100}
        height={24}
        className={cn("object-contain", className, collapse && "w-0 opacity-0")}
        {...props}
        src="https://cdn.renzoa.in/renzoaDark.svg"
        alt="Renzoa"
      />
    </Link>
  );
}
