import type { ReactNode } from "react";
import { dsCn } from "./ds-cn";

/** Two tape strips on the top corners of a photo. Counts as ONE identity element. Wraps the photo box. */
export function TapePins({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={dsCn("relative", className)}>
      {children}
      <span data-identity="pins" aria-hidden className="st-pins">
        <i />
        <i />
      </span>
    </div>
  );
}
