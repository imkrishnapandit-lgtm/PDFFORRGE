"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Layers,
  Scissors,
  Shrink,
  FileText,
  PenTool,
  ScanText,
  ChevronRight,
  ShieldCheck,
  Image,
  Lock,
  RotateCw,
  FilePenLine,
  FileOutput,
  Sparkles,
  GraduationCap,
  Eraser,
  ArrowRight,
  Upload,
  SlidersHorizontal,
  Download,
  Zap,
  Check,
  MoveUpRight,
} from "lucide-react";
import { TOOLS } from "@/lib/tool-registry";

const featured = [
  { name: "Merge PDF", description: "Combine multiple PDFs into one file.", href: "/merge-pdf", icon: Layers, color: "rose" },
  { name: "Split PDF", description: "Separate pages into smaller files.", href: "/split-pdf", icon: Scissors, color: "violet" },
  { name: "Compress PDF", description: "Make large PDFs easier to share.", href: "/compress-pdf", icon: Shrink, color: "emerald" },
  { name: "PDF Editor", description: "Edit, annotate and manage PDFs.", href: "/editor", icon: FilePenLine, color: "blue" },
];

const icons: Record<string, typeof Layers> = {
  "merge-pdf": Layers,
  "split-pdf": Scissors,
  "compress-pdf": Shrink,
  "sign-pdf": PenTool,
  "pdf-to-word": FileText,
  "word-to-pdf": FileText,
  "pdf-to-jpg": Image,
  "jpg-to-pdf": Image,
  "ocr-pdf": ScanText,
  "protect-pdf": Lock,
  "rotate-pdf": RotateCw,
  "redact-pdf": Eraser,
};

const moreOptions = [
  { name: "PDF to Word", href: "/pdf-to-word", icon: FileText, color: "blue" },
  { name: "Word to PDF", href: "/word-to-pdf", icon: FileOutput, color: "blue" },
  { name: "PDF to JPG", href: "/pdf-to-jpg", icon: Image, color: "violet" },
  { name: "JPG to PDF", href: "/jpg-to-pdf", icon: Image, color: "rose" },
  { name: "Sign PDF", href: "/sign-pdf", icon: PenTool, color: "emerald" },
  { name: "Redact PDF", href: "/redact-pdf", icon: Eraser, color: "rose" },
  { name: "AI PDF", href: "/ai", icon: Sparkles, color: "amber" },
  { name: "Student Mode", href: "/ai/student", icon: GraduationCap, color: "emerald" },
];

export function HomeDashboard() {
  const [query, setQuery] = useState("");
  const results = useMemo(
    () => TOOLS.filter((tool) => `${tool.name} ${tool.description}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8),
    [query],
  );

  return (
    <div className="home-dashboard">
      <section className="home-top-section mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pt-14 md:pb-14 lg:px-8">
        <div className="home-hero">
          <div className="home-hero-copy">
            <p className="home-hero-badge"><Zap aria-hidden="true" /> Fast <span>·</span> Secure <span>·</span> Easy to use</p>
            <h1>Work smarter<br className="hidden sm:block" />{" "}<span>with PDFs.</span></h1>
            <p className="home-hero-subtitle">Simple, powerful and fast PDF tools for everyone.</p>
          </div>
          <div className="pdf-hero-art" aria-hidden="true">
            <span className="pdf-art-glow" />
            <span className="pdf-art-orbit pdf-art-orbit-one" />
            <span className="pdf-art-orbit pdf-art-orbit-two" />
            <div className="pdf-art-page pdf-art-page-back"><span /><span /><span /></div>
            <div className="pdf-art-page pdf-art-page-front">
              <span className="pdf-art-mark"><FileText /></span>
              <span className="pdf-art-line long" /><span className="pdf-art-line" /><span className="pdf-art-line short" />
              <span className="pdf-art-progress"><i /></span>
            </div>
            <span className="pdf-art-check"><Check /></span>
            <span className="pdf-art-spark"><Sparkles /></span>
            <span className="pdf-art-label">PDF</span>
          </div>
        </div>

        <label className="home-search">
          <Search className="h-5 w-5 shrink-0" aria-hidden="true" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What do you want to do with your PDF?" aria-label="Search PDF tools" />
          {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search">×</button> : <span className="home-search-shortcut">⌘ K</span>}
        </label>

        {query ? (
          <section className="home-search-results" aria-label="Search results">
            <div className="mb-3 flex items-baseline justify-between"><h2 className="section-title">Search results</h2><span className="text-xs text-muted">{results.length} tools</span></div>
            {results.length > 0 ? <div className="home-tool-list">{results.map((tool) => {
              const Icon = icons[tool.slug] ?? FileText;
              return <Link key={tool.slug} href={`/${tool.slug}`} className="home-list-card"><span className="tool-icon blue"><Icon /></span><span className="min-w-0 flex-1"><b>{tool.name}</b><small>{tool.description}</small></span><ChevronRight className="h-4 w-4 text-muted" /></Link>;
            })}</div> : <p className="home-no-results">No tools match “{query}”. Try a different search.</p>}
          </section>
        ) : (
          <>
            <section className="home-popular" aria-labelledby="popular-tools-title">
              <div className="home-section-heading"><div><p className="home-section-kicker">Your everyday toolkit</p><h2 id="popular-tools-title">Popular tools</h2></div><Link href="/tools" className="home-view-all">View all tools <ArrowRight aria-hidden="true" /></Link></div>
              <div className="home-grid">{featured.map(({ name, description, href, icon: Icon, color }) => <Link key={name} href={href} className={`home-tool-card ${color}`}>
                <span className="tool-icon"><Icon /></span><span className="home-tool-card-copy"><b>{name}</b><small>{description}</small></span><span className="home-card-arrow"><MoveUpRight aria-hidden="true" /></span>
              </Link>)}</div>
            </section>

            <section className="home-more-section" aria-labelledby="more-tools-title">
              <div className="home-section-heading compact"><div><p className="home-section-kicker">A tool for every task</p><h2 id="more-tools-title">More tools</h2></div><Link href="/tools" className="home-view-all">Explore all <ArrowRight aria-hidden="true" /></Link></div>
              <div className="home-more-grid">{moreOptions.map(({ name, href, icon: Icon, color }) => <Link key={name} href={href} className="home-mini-tool"><span className={`mini-icon ${color}`}><Icon /></span><span>{name}</span><ChevronRight className="home-mini-arrow" aria-hidden="true" /></Link>)}</div>
            </section>

            <p className="home-privacy"><ShieldCheck aria-hidden="true" /> Your files stay in your library until you delete them.</p>
          </>
        )}
      </section>

      {!query && <>
        <section className="home-ai-section" aria-labelledby="home-ai-title">
          <div className="home-ai-inner">
            <div className="home-ai-copy">
              <span className="home-ai-label"><Sparkles aria-hidden="true" /> AI PDF</span>
              <h2 id="home-ai-title">Ask your document instead of reading all of it.</h2>
              <p>Summarize, generate notes, quiz yourself, or ask direct questions — with answers grounded in your PDF.</p>
              <Link href="/ai" className="home-ai-link">Explore AI tools <ArrowRight aria-hidden="true" /></Link>
            </div>
            <div className="home-ai-demo" aria-label="Example question and answer from a PDF">
              <div className="home-ai-demo-heading"><span className="home-ai-file"><FileText aria-hidden="true" /></span><span><b>Project brief.pdf</b><small>AI workspace · Ready</small></span><Sparkles aria-hidden="true" /></div>
              <div className="home-ai-question">What are the payment terms in section 4?</div>
              <div className="home-ai-answer"><p>Section 4 sets Net-30 payment terms with a 1.5% monthly late fee.</p><span>Source: page 6</span></div>
              <div className="home-ai-demo-foot"><span className="home-ai-dot" /> Answers grounded in your PDF</div>
            </div>
          </div>
        </section>

        <section className="home-how-section" aria-labelledby="home-how-title">
          <div className="home-how-inner">
            <div className="home-how-heading"><span className="home-section-kicker">A simpler way to work</span><h2 id="home-how-title">From upload to done in minutes</h2><p>Everything you need to finish your document in three quick steps.</p></div>
            <ol className="home-how-steps">
              <li><span className="home-step-icon"><Upload aria-hidden="true" /></span><span className="home-step-number">01</span><b>Upload your PDF</b><p>Choose a file from your device or your library.</p></li>
              <li><span className="home-step-icon"><SlidersHorizontal aria-hidden="true" /></span><span className="home-step-number">02</span><b>Choose a tool</b><p>Merge, split, compress, convert, edit, or ask AI.</p></li>
              <li><span className="home-step-icon"><Download aria-hidden="true" /></span><span className="home-step-number">03</span><b>Get your result</b><p>Preview the finished file and save it to your library.</p></li>
            </ol>
          </div>
        </section>

        <section className="home-bottom-cta" aria-labelledby="home-cta-title">
          <div className="home-bottom-cta-inner"><span className="home-cta-mark"><Layers aria-hidden="true" /></span><h2 id="home-cta-title">Your next PDF task starts here.</h2><p>Pick a tool and get back to the work that matters.</p><Link href="/tools" className="home-cta-button">Explore PDF tools <ArrowRight aria-hidden="true" /></Link></div>
        </section>
      </>}
    </div>
  );
}
