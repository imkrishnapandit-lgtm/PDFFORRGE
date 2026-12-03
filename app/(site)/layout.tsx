import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { MobileTabbar } from "@/components/mobile-tabbar";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileTabbar />
    </div>
  );
}
