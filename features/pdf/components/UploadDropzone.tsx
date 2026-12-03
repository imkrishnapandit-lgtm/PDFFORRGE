"use client";
import { useRouter } from "next/navigation";
import { FileDropzone } from "./FileDropzone";
import { FileList } from "./FileList";
import { useFileUpload } from "../hooks/use-file-upload";

export function UploadDropzone() {
  const router = useRouter();
  const { files, addFiles, removeFile, cancelUpload, retryFile } = useFileUpload();

  return (
    <div>
      <FileDropzone
        acceptLabel="PDF, JPG or PNG"
        accept="application/pdf,.pdf,image/jpeg,.jpg,.jpeg,image/png,.png"
        onFilesSelected={(list) => {
          addFiles(list);
          // In a real build this would deep-link into a chosen tool once
          // the upload resolves; for now it surfaces the tool directory.
          setTimeout(() => router.push("/tools"), 900);
        }}
      />
      <FileList files={files} onRemove={removeFile} onCancel={cancelUpload} onRetry={retryFile} />
    </div>
  );
}
