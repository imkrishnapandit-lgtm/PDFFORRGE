import { GenericToolClient } from "@/features/pdf/components/GenericToolClient";
import { getTool } from "@/lib/tool-registry";

export default function PdfToJpgPage() {
  const tool = getTool("pdf-to-jpg");
  if (!tool) return null;
  return <GenericToolClient tool={tool} />;
}
