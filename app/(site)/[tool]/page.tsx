import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTool } from "@/lib/tool-registry";
import { GenericToolClient } from "@/features/pdf/components/GenericToolClient";

type Params = Promise<{ tool: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return { title: tool.name, description: tool.description };
}

export default async function GenericToolPage({ params }: { params: Params }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  // `tool` is plain serializable data (strings), so it's safe to hand to a
  // Client Component. Resolving a Lucide icon *component* here and passing
  // it down would not be — component/function references can't cross the
  // server → client boundary as props, so the icon lookup happens inside
  // GenericToolClient instead.
  return <GenericToolClient tool={tool} />;
}
