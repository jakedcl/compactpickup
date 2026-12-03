import Link from "next/link";
import { DataSticker, Stamp, TapePins, TapeTag } from "@/components/ui/ds-index";
import { cardSticker, sourceStampText, tapeYears } from "@/lib/shopTape";

/** Shop Tape primitives, every variant. Lives on its own route so /styleguide keeps the "other pages" identity budget. */
export default function ShopTapeStyleguidePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-12">
      <Link href="/styleguide" className="text-ds-chip text-ds-accent underline-offset-4 hover:underline">
        ← Styleguide
      </Link>
      <h1 className="mt-3 text-ds-h1 font-semibold tracking-tight">Shop Tape</h1>
      <p className="mt-2 max-w-2xl text-ds-body text-ds-muted">
        Yellow is masking tape and nothing else. Blue #0033CC is sticker and stamp ink. All text comes from data
        (<code className="font-ds-mono">src/lib/shopTape.ts</code>). Each page has a budget of identity elements; see
        docs/internal/shop-tape/README.md.
      </p>

      <section id="tape" className="mt-8 border-t border-ds-line pt-6">
        <h2 className="mb-4 text-ds-h2 font-semibold tracking-tight">Tape</h2>
        <div className="flex flex-wrap items-center gap-6">
          <TapeTag variant="kicker">Field guide · 57 trucks</TapeTag>
          <TapeTag variant="chip" shape="b">1980s ×</TapeTag>
          <span className="relative inline-block px-3 py-2 text-ds-body font-medium">
            Browse
            <TapeTag variant="nav" shape="c" />
          </span>
        </div>
        <p className="mt-3 text-ds-meta text-ds-muted">Torn-end shapes a, b, c:</p>
        <div className="mt-2 flex flex-wrap gap-4">
          {(["a", "b", "c"] as const).map((shape) => (
            <TapeTag key={shape} shape={shape} variant="kicker">
              Shape {shape} · {tapeYears({ start: 1978, end: 1987 })}
            </TapeTag>
          ))}
        </div>
      </section>

      <section id="pins" className="mt-8 border-t border-ds-line pt-6">
        <h2 className="mb-4 text-ds-h2 font-semibold tracking-tight">Pins and sticker</h2>
        <TapePins className="max-w-md">
          <div className="relative aspect-[4/3] rounded-ds-md bg-ds-surface-soft">
            <DataSticker inset>{cardSticker({ rank: { engine: "turbo" } }) ?? ""}</DataSticker>
          </div>
        </TapePins>
      </section>

      <section id="stamp" className="mt-10 border-t border-ds-line pt-6">
        <h2 className="mb-4 text-ds-h2 font-semibold tracking-tight">Stamp</h2>
        <Stamp>{sourceStampText(["a", "b", "c", "d"]) ?? ""}</Stamp>
      </section>

      <section id="contrast" className="mt-10 border-t border-ds-line pt-6">
        <h2 className="mb-2 text-ds-h2 font-semibold tracking-tight">Contrast</h2>
        <p className="text-ds-body text-ds-muted">
          Tape ink on tape 14:1 or better. White on stamp blue 8.95:1. Stamp blue on white 8.95:1.
        </p>
      </section>
    </div>
  );
}
