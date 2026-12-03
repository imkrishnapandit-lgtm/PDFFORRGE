import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FileDropzone } from "@/features/pdf/components/FileDropzone";

describe("FileDropzone", () => {
  it("renders the upload prompt", () => {
    render(<FileDropzone onFilesSelected={() => {}} />);
    expect(screen.getByText(/drop your files here/i)).toBeInTheDocument();
  });

  it("calls onFilesSelected when a file is dropped", () => {
    const onFilesSelected = vi.fn();
    render(<FileDropzone onFilesSelected={onFilesSelected} />);
    const dropzone = screen.getByRole("button", { name: /upload/i });
    const file = new File(["%PDF-1.4"], "test.pdf", { type: "application/pdf" });
    fireEvent.drop(dropzone, { dataTransfer: { files: [file] } });
    expect(onFilesSelected).toHaveBeenCalledTimes(1);
  });
});
