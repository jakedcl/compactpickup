"use client";

import { useState } from "react";
import {
  Badge,
  BottomSheet,
  Button,
  Card,
  Chip,
  Dialog,
  Field,
  IconButton,
  Panel,
  Popover,
  PopoverSection,
  SearchBox,
  SearchSuggestion,
  Select,
  Skeleton,
  Table,
  Tabs,
} from "@/components/ui/ds-index";

const COLORS: Array<{ name: string; token: string; className: string }> = [
  { name: "Surface", token: "--ds-color-surface", className: "bg-ds-surface border border-ds-line" },
  { name: "Soft", token: "--ds-color-surface-soft", className: "bg-ds-surface-soft" },
  { name: "Line", token: "--ds-color-line", className: "bg-ds-line" },
  { name: "Ink", token: "--ds-color-ink", className: "bg-ds-ink" },
  { name: "Muted", token: "--ds-color-muted", className: "bg-ds-muted" },
  { name: "Accent", token: "--ds-color-accent", className: "bg-ds-accent" },
  { name: "Accent soft", token: "--ds-color-accent-soft", className: "bg-ds-accent-soft" },
  { name: "Highlight", token: "--ds-color-highlight", className: "bg-ds-highlight" },
];

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6 border-b border-ds-line py-8 last:border-b-0">
      <h2 className="mb-4 text-ds-h2 font-semibold tracking-tight text-ds-ink">{title}</h2>
      {children}
    </section>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

export default function StyleguideClient() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [tab, setTab] = useState("specs");
  const [selectValue, setSelectValue] = useState("4wd");
  const [query, setQuery] = useState("toyota");
  const [chipOn, setChipOn] = useState(true);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-12">
      <header className="mb-10">
        <p className="font-ds-mono text-ds-meta uppercase tracking-widest text-ds-muted">
          Phase 1 · Marketplace
        </p>
        <h1 className="mt-2 text-ds-display font-semibold tracking-tight text-ds-ink">
          Compact Pickup UI
        </h1>
        <p className="mt-3 max-w-2xl text-ds-body text-ds-muted">
          Tokens and primitives for the Marketplace catalog UI.
          until later phases.
        </p>
      </header>

      <nav aria-label="Styleguide sections" className="mb-8 flex flex-wrap gap-2">
        {[
          ["tokens", "Tokens"],
          ["buttons", "Buttons"],
          ["chips", "Chips & badges"],
          ["surfaces", "Card & panel"],
          ["forms", "Field & search"],
          ["overlays", "Overlays"],
          ["data", "Table & skeleton"],
          ["/styleguide/shop-tape", "Shop Tape"],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href.startsWith("/") ? href : `#${href}`}
            className="inline-flex min-h-11 items-center rounded-ds-pill border border-ds-line bg-ds-surface-soft px-3 text-ds-chip font-medium text-ds-ink hover:border-ds-muted"
          >
            {label}
          </a>
        ))}
      </nav>

      <Section id="tokens" title="Color & type tokens">
        <h3 className="mb-3 text-ds-chip font-medium text-ds-muted">Color swatches</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {COLORS.map((c) => (
            <div key={c.name} className="flex flex-col gap-2">
              <div className={`h-16 w-full rounded-ds-md ${c.className}`} />
              <div>
                <p className="text-ds-chip font-medium">{c.name}</p>
                <p className="font-ds-mono text-ds-meta text-ds-muted">{c.token}</p>
              </div>
            </div>
          ))}
        </div>
        <h3 className="mb-3 mt-8 text-ds-chip font-medium text-ds-muted">Type scale</h3>
        <div className="flex flex-col gap-3">
          <p className="text-ds-display font-semibold tracking-tight">Display · Find any compact pickup</p>
          <p className="text-ds-h1 font-semibold tracking-tight">H1 · Model name</p>
          <p className="text-ds-h2 font-semibold tracking-tight">H2 · Popular trucks</p>
          <p className="text-ds-body">Body · Specs, engines, photos and sources.</p>
          <p className="font-ds-mono text-ds-meta text-ds-muted">Meta · 3 engines · up to 94 hp</p>
          <p className="text-ds-chip font-medium">Chip · 4WD 40</p>
        </div>
        <h3 className="mb-3 mt-8 text-ds-chip font-medium text-ds-muted">Radius & elevation</h3>
        <Row>
          <Swatch className="h-14 w-24 rounded-ds-sm border border-ds-line bg-ds-surface-soft shadow-ds-card" />
          <Swatch className="h-14 w-24 rounded-ds-md border border-ds-line bg-ds-surface shadow-ds-card" />
          <Swatch className="h-14 w-24 rounded-ds-lg border border-ds-line bg-ds-surface shadow-ds-pop" />
          <Swatch className="h-10 w-28 rounded-ds-pill border border-ds-line bg-ds-accent-soft" />
        </Row>
      </Section>

      <Section id="buttons" title="Button & IconButton">
        <h3 className="mb-3 text-ds-chip font-medium text-ds-muted">Button variants</h3>
        <Row>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </Row>
        <h3 className="mb-3 mt-6 text-ds-chip font-medium text-ds-muted">Sizes</h3>
        <Row>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button fullWidth className="max-w-xs">
            Full width
          </Button>
        </Row>
        <h3 className="mb-3 mt-6 text-ds-chip font-medium text-ds-muted">IconButton</h3>
        <Row>
          <IconButton label="Search" variant="default">
            <SearchIcon />
          </IconButton>
          <IconButton label="Search" variant="ghost">
            <SearchIcon />
          </IconButton>
          <IconButton label="Scan" variant="accent">
            <ScanIcon />
          </IconButton>
        </Row>
      </Section>

      <Section id="chips" title="Chip & Badge">
        <Row>
          <Chip variant="default" count={12}>
            RWD
          </Chip>
          <Chip
            variant={chipOn ? "selected" : "default"}
            count={40}
            onClick={() => setChipOn((v) => !v)}
          >
            4WD
          </Chip>
          <Badge tone="neutral">57 trucks</Badge>
          <Badge tone="accent">Featured</Badge>
          <Badge tone="highlight">22R</Badge>
          <Badge tone="success">Approved</Badge>
          <Badge tone="danger">Rejected</Badge>
        </Row>
      </Section>

      <Section id="surfaces" title="Card & Panel">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <p className="text-ds-chip font-medium text-ds-muted">Toyota · 1979–1988</p>
            <p className="mt-1 text-ds-h2 font-semibold">Pickup</p>
            <p className="mt-2 font-ds-mono text-ds-meta text-ds-muted">RWD · 22R</p>
          </Card>
          <Panel title="Engines" variant="soft">
            <p className="text-ds-body text-ds-muted">
              Grouped spec copy and filter controls land here in phase 3.
            </p>
          </Panel>
        </div>
      </Section>

      <Section id="forms" title="Field, SearchBox & Select">
        <div className="grid max-w-lg gap-6">
          <Field label="Email" hint="Binder sign-in only." placeholder="you@example.com" type="email" />
          <Field label="Year" error="Enter a four-digit year." defaultValue="19" />
          <SearchBox
            value={query}
            onValueChange={setQuery}
            placeholder="Search trucks…"
            aria-label="Search catalog"
            suggestions={
              <>
                <SearchSuggestion
                  id="sg-1"
                  selected
                  onSelect={() => setQuery("Toyota Pickup")}
                >
                  Toyota Pickup · 1979–1988
                </SearchSuggestion>
                <SearchSuggestion id="sg-2" onSelect={() => setQuery("Toyota Tacoma")}>
                  Toyota Tacoma · 1995–2004
                </SearchSuggestion>
              </>
            }
            suggestionsOpen={query.length > 0}
          />
          <Select
            label="Drivetrain"
            value={selectValue}
            onChange={setSelectValue}
            options={[
              { value: "rwd", label: "RWD" },
              { value: "4wd", label: "4WD" },
              { value: "awd", label: "AWD" },
            ]}
          />
        </div>
      </Section>

      <Section id="overlays" title="Tabs, Dialog, Popover & BottomSheet">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            {
              id: "specs",
              label: "Specs",
              panel: <p>Striped spec table on the truck page uses the Table primitive.</p>,
            },
            {
              id: "engines",
              label: "Engines",
              panel: <p>Engine panels reuse Panel + Card in a later phase.</p>,
            },
            {
              id: "photos",
              label: "Photos",
              panel: <p>Gallery keeps Lightbox logic; only the chrome changes.</p>,
            },
          ]}
        />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setDialogOpen(true)}>
            Open dialog
          </Button>
          <Button variant="secondary" onClick={() => setSheetOpen(true)}>
            Open bottom sheet
          </Button>
          <Popover
            label="Filter"
            trigger={
              <span className="flex items-center gap-2">
                Decade <Badge tone="neutral">1980s</Badge>
              </span>
            }
          >
            <PopoverSection>
              <Chip variant="selected">1980s</Chip>
              <Chip variant="default">1990s</Chip>
            </PopoverSection>
          </Popover>
        </div>
        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="Example dialog">
          <p>Dialogs confirm destructive binder actions and scanner consent in later phases.</p>
        </Dialog>
        <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Filters">
          <Row>
            <Chip variant="selected" count={18}>
              4WD
            </Chip>
            <Chip variant="default" count={9}>
              RWD
            </Chip>
          </Row>
        </BottomSheet>
      </Section>

      <Section id="data" title="Table & Skeleton">
        <Table
          caption="Dimensions (example)"
          rows={[
            { label: "Wheelbase", value: '102.2"' },
            { label: "Length", value: '174.6"' },
            { label: "Width", value: '65.0"' },
            { label: "Height", value: '58.7"' },
          ]}
        />
        <h3 className="mb-3 mt-8 text-ds-chip font-medium text-ds-muted">Card loading state</h3>
        <Card padding="md" className="max-w-sm">
          <Skeleton className="mb-3 h-32 w-full" />
          <Skeleton className="mb-2 h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </Card>
      </Section>
    </div>
  );
}

function Swatch({ className }: { className: string }) {
  return <div className={className} aria-hidden />;
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ScanIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 7V5a1 1 0 0 1 1-1h2M20 7V5a1 1 0 0 0-1-1h-2M4 17v2a1 1 0 0 0 1 1h2M20 17v2a1 1 0 0 1-1 1h-2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="7" y="9" width="10" height="6" rx="1" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}