import { dsCn } from "./ds-cn";

/** Blue rubber stamp. Decorative: the text must repeat information that is visible elsewhere on the page. */
export function Stamp({ children, className }: { children: string; className?: string }) {
  return (
    <span data-identity="stamp" aria-hidden className={dsCn("st-stamp", className)}>
      {children}
    </span>
  );
}
