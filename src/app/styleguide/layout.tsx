import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Design system styleguide",
  robots: { index: false, follow: false },
};

/** Isolated shell: Geist + ds tokens only (no SiteHeader / VHS chrome). */
export default function StyleguideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ds-surface font-ds-sans text-ds-body text-ds-ink antialiased">
      {children}
    </div>
  );
}