"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Camera, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/components/providers/locale-provider";

export function PaymentScreenshotUpload({
  orderId,
  hasScreenshot,
  transactionId: initialTrxId,
  onUploaded,
}: {
  orderId: string;
  hasScreenshot: boolean;
  transactionId?: string | null;
  onUploaded: () => void;
}) {
  const { m } = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [transactionId, setTransactionId] = useState(initialTrxId ?? "");
  const [preview, setPreview] = useState<string | null>(
    hasScreenshot ? `/api/orders/${orderId}/payment-screenshot` : null,
  );

  const handleFile = async (file: File) => {
    setPreview(URL.createObjectURL(file));
    setUploading(true);

    const formData = new FormData();
    formData.append("screenshot", file);
    if (transactionId) formData.append("transactionId", transactionId);

    try {
      const res = await fetch(`/api/orders/${orderId}/payment-screenshot`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error?.message ?? "আপলোড ব্যর্থ");
        return;
      }
      toast.success(m("screenshotUploaded"));
      setPreview(`/api/orders/${orderId}/payment-screenshot?t=${Date.now()}`);
      onUploaded();
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="trx">{m("transactionId")}</Label>
        <Input
          id="trx"
          placeholder="e.g. CKA12XY7ZP"
          value={transactionId}
          onChange={(e) => setTransactionId(e.target.value)}
          className="h-12 text-base"
        />
      </div>

      {preview ? (
        <div className="relative overflow-hidden rounded-xl border">
          <img
            src={preview}
            alt="Payment screenshot"
            className="max-h-64 w-full object-contain bg-slate-50"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="absolute right-2 top-2"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full flex-col items-center gap-3 rounded-xl border-2 border-dashed border-teal-200 bg-teal-50/50 p-8 transition-colors hover:border-teal-400 hover:bg-teal-50"
        >
          {uploading ? (
            <Loader2 className="h-10 w-10 animate-spin text-teal-600" />
          ) : (
            <Upload className="h-10 w-10 text-teal-600" />
          )}
          <span className="text-base font-medium text-teal-800">{m("uploadScreenshot")}</span>
          <span className="text-sm text-slate-500">{m("tapToUpload")}</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
    </div>
  );
}
