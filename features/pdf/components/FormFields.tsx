"use client";
import { useState } from "react";
import { Type, CheckSquare, CircleDot, ChevronDown, Calendar, PenTool, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type FormFieldType = "text" | "checkbox" | "radio" | "dropdown" | "date" | "signature";

export interface FormField {
  id: string;
  type: FormFieldType;
  label: string;
  required: boolean;
  options?: string[];
}

const FIELD_TYPES: { type: FormFieldType; label: string; icon: typeof Type }[] = [
  { type: "text", label: "Text field", icon: Type },
  { type: "checkbox", label: "Checkbox", icon: CheckSquare },
  { type: "radio", label: "Radio", icon: CircleDot },
  { type: "dropdown", label: "Dropdown", icon: ChevronDown },
  { type: "date", label: "Date", icon: Calendar },
  { type: "signature", label: "Signature", icon: PenTool },
];

export function FormFieldPalette({ onAdd }: { onAdd: (type: FormFieldType) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {FIELD_TYPES.map((f) => (
        <button
          key={f.type}
          onClick={() => onAdd(f.type)}
          className="focus-ring flex flex-col items-center gap-1.5 rounded-md border border-border bg-surface p-3 text-xs hover:border-signal/40"
        >
          <f.icon className="h-4 w-4 text-signal" />
          {f.label}
        </button>
      ))}
    </div>
  );
}

export function FormFieldProperties({
  field,
  onChange,
  onDelete,
}: {
  field: FormField;
  onChange: (patch: Partial<FormField>) => void;
  onDelete: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="field-label">Label</Label>
        <Input id="field-label" value={field.label} onChange={(e) => onChange({ label: e.target.value })} />
      </div>
      {(field.type === "radio" || field.type === "dropdown") && (
        <div className="space-y-1.5">
          <Label htmlFor="field-options">Options (comma separated)</Label>
          <Input
            id="field-options"
            value={field.options?.join(", ") ?? ""}
            onChange={(e) => onChange({ options: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
          />
        </div>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 rounded border-border" checked={field.required} onChange={(e) => onChange({ required: e.target.checked })} />
        Required
      </label>
      <Button variant="danger" size="sm" onClick={onDelete}>
        <Trash2 className="h-4 w-4" /> Delete field
      </Button>
    </div>
  );
}

export function FormFieldPreview({ field, selected, onSelect }: { field: FormField; selected: boolean; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "focus-ring w-full rounded-md border p-3 text-left text-sm",
        selected ? "border-signal bg-signal/5" : "border-border bg-surface hover:border-signal/40"
      )}
    >
      <p className="font-medium">
        {field.label} {field.required && <span className="text-danger">*</span>}
      </p>
      <div className="mt-1.5 text-muted">
        {field.type === "text" && <div className="h-8 rounded border border-dashed border-border" />}
        {field.type === "checkbox" && <div className="h-5 w-5 rounded border border-border" />}
        {field.type === "radio" && <div className="h-5 w-5 rounded-full border border-border" />}
        {field.type === "dropdown" && <div className="h-8 rounded border border-dashed border-border" />}
        {field.type === "date" && <div className="h-8 w-32 rounded border border-dashed border-border" />}
        {field.type === "signature" && <div className="h-10 w-40 rounded border border-dashed border-border" />}
      </div>
    </button>
  );
}

export function useFormFields() {
  const [fields, setFields] = useState<FormField[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function addField(type: FormFieldType) {
    const id = `field_${Math.random().toString(36).slice(2, 9)}`;
    const label = `${type.charAt(0).toUpperCase()}${type.slice(1)} field`;
    setFields((prev) => [...prev, { id, type, label, required: false }]);
    setSelectedId(id);
  }

  function updateField(id: string, patch: Partial<FormField>) {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  function deleteField(id: string) {
    setFields((prev) => prev.filter((f) => f.id !== id));
    setSelectedId((s) => (s === id ? null : s));
  }

  return { fields, selectedId, setSelectedId, addField, updateField, deleteField };
}
