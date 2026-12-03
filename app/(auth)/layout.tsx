import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surfaceMuted/40 px-4 py-12">
      <Link href="/" className="focus-ring mb-8 flex items-center gap-2 rounded">
        <BrandMark size="md" />
        <span className="font-display text-lg font-semibold tracking-tight">PDFForge</span>
      </Link>
      <div className="w-full flex justify-center">{children}</div>
    </div>
  );
}
