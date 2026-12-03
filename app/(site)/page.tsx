import type { Metadata } from "next";
import { HomeDashboard } from "@/features/home/HomeDashboard";

export const metadata: Metadata = { title: "All your PDF tools, one platform" };

export default function HomePage() {
  return <HomeDashboard />;
}
