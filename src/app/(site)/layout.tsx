import GlobalSearch from "@/components/GlobalSearch";
import SiteScanChrome from "@/components/scan/SiteScanChrome";
import SiteFooter from "@/components/ui/SiteFooter";
import SiteHeader from "@/components/ui/SiteHeader";
import "@/components/home-game.css";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <a
        href="#content"
        className="sr-only left-4 top-4 z-[var(--z-ds-dialog)] rounded-ds-md bg-ds-ink px-4 py-2 font-ds-sans text-ds-body text-ds-surface focus:not-sr-only focus:absolute focus:outline-2 focus:outline-offset-2 focus:outline-ds-accent"
      >
        Skip to content
      </a>
      <SiteHeader />
      <div id="content">
        <SiteScanChrome>{children}</SiteScanChrome>
      </div>
      <SiteFooter />
      <GlobalSearch />
    </>
  );
}
