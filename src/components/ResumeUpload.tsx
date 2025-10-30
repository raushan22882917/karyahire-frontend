import React, { useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

const ResumeUpload = ({ onUploadSuccess }: { onUploadSuccess?: () => void }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/functions/v1/analyze-resume", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      onUploadSuccess?.();
    } else {
      setError("Failed to upload/parse resume.");
    }
    setUploading(false);
  };

  return (
    <Card>
      <CardContent className="p-8 text-center">
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          ref={fileInputRef}
          className="hidden"
          onChange={handleFileChange}
          disabled={uploading}
        />
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : "Upload Resume"}
        </button>
        {error && <div className="text-red-500 mt-2">{error}</div>}
      </CardContent>
    </Card>
  );
};

export default ResumeUpload; 