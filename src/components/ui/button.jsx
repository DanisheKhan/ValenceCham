import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-colors duration-350 ease-[cubic-bezier(0.22,0.61,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 disabled:pointer-events-none disabled:opacity-55 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-green-700 text-white hover:bg-green-800 active:bg-green-800",
        secondary:
          "border border-green-700 bg-white text-green-700 hover:bg-green-50",
        mint:
          "bg-mint text-green-900 hover:bg-green-100",
        ghost:
          "text-green-700 hover:bg-green-50 hover:text-green-800",
        text:
          "text-green-700 underline-offset-4 hover:text-green-800 hover:underline px-0",
      },
      size: {
        sm: "h-9 px-3.5 text-sm",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-[0.9375rem]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

const Button = forwardRef(function Button(
  { className, variant, size, to, href, type = "button", children, ...props },
  ref,
) {
  const classes = cn(buttonVariants({ variant, size }), className);

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button ref={ref} type={type} className={classes} {...props}>
      {children}
    </button>
  );
});

export { Button };
