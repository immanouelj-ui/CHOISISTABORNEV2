import { clsx } from "clsx";
import Link from "next/link";
import type { ButtonHTMLAttributes, MouseEventHandler } from "react";

type BaseProps = {
  variant?: "primary" | "secondary" | "inverse";
  size?: "sm" | "md" | "lg";
  className?: string;
};

type ButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type LinkProps = BaseProps & {
  href: string;
  children: React.ReactNode;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

// L'effet de vague est décrit dans app/globals.css (.btn-wave).
const styles = {
  primary: "btn-wave-primary bg-paper text-white",
  secondary: "btn-wave-secondary border border-paper/25 text-paper",
  inverse: "btn-wave-light bg-white text-night",
};

const sizes = {
  sm: "min-h-10 px-4 py-2 text-sm",
  md: "min-h-11 px-6 py-3 text-sm",
  lg: "min-h-[3.25rem] px-8 py-4 text-base",
};

const classes = ({ variant = "primary", size = "md", className }: BaseProps) =>
  clsx("btn-wave inline-flex items-center justify-center gap-2 rounded-full text-center font-semibold", styles[variant], sizes[size], className);

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return <button className={classes({ variant, size, className })} {...props} />;
}

export function ButtonLink({ variant, size, className, href, children, onClick }: LinkProps) {
  return (
    <Link href={href} onClick={onClick} className={classes({ variant, size, className })}>
      {children}
    </Link>
  );
}
