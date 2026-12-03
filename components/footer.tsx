import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/tools", label: "All tools" },
      { href: "/editor", label: "PDF editor" },
      { href: "/ai", label: "AI PDF" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "Developers",
    links: [
      { href: "/dashboard/api", label: "API reference" },
      { href: "/dashboard/api", label: "API keys" },
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "#", label: "About" },
      { href: "#", label: "Security" },
      { href: "#", label: "Privacy" },
      { href: "#", label: "Terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-ink text-paper-fixed">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          <div className="col-span-2">
            <div className="flex items-center gap-2">
              <BrandMark size="md" />
              <span className="font-display text-lg font-semibold">PDFForge</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-paper-fixed/70">
              Every PDF tool you need, built for speed and kept out of anyone else&apos;s hands but yours.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-paper-fixed/90">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="focus-ring rounded text-sm text-paper-fixed/70 hover:text-paper-fixed">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-paper-fixed/10 pt-6 text-xs text-paper-fixed/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} PDFForge. All rights reserved.</p>
          <p>Uploaded and processed files stay in your library until you delete them.</p>
        </div>
      </div>
    </footer>
  );
}
