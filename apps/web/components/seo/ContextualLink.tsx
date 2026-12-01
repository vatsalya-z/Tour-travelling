import React from "react";
import Link from "next/link";

interface ContextualLinkProps {
  href: string;
  children: React.ReactNode;
  title?: string;
  className?: string;
}

/**
 * Descriptive contextual internal link styled for body copy & guide paragraphs.
 */
export default function ContextualLink({
  href,
  children,
  title,
  className = "",
}: ContextualLinkProps) {
  return (
    <Link
      href={href}
      title={title}
      className={`font-semibold text-[#082B50] underline decoration-[#F15A24]/60 underline-offset-3 hover:text-[#F15A24] hover:decoration-[#F15A24] transition-colors ${className}`}
    >
      {children}
    </Link>
  );
}
