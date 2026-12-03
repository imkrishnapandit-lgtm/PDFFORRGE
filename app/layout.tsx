import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://pdfforge.app"),
  title: { default: "PDFForge — All your PDF tools, one platform", template: "%s · PDFForge" },
  description:
    "Merge, split, compress, convert, sign, and intelligently work with your PDFs. Fast, secure, and free to start.",
  openGraph: {
    title: "PDFForge — All your PDF tools, one platform",
    description: "Convert, compress, edit, merge, sign and intelligently work with your documents.",
    url: "https://pdfforge.app",
    siteName: "PDFForge",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "PDFForge", description: "All your PDF tools, one powerful platform." },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${display.variable} ${body.variable} ${mono.variable} font-body antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
