import { useRef, useState } from "react";
import axios from "axios";

function OCRUpload({ setForm, setImagePreview, onError }) {
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState("");
  const inputRef = useRef(null);

  const handleUpload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onError?.("Please upload a valid image file.");
      return;
    }

    setFileName(file.name);

    if (setImagePreview) {
      const reader = new FileReader();
      reader.onload = (event) => setImagePreview(event.target.result);
      reader.readAsDataURL(file);
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      onError?.(null);

      const res = await axios.post("http://127.0.0.1:8000/ocr", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const data = res.data?.nutrition || {};
      setForm((prev) => ({
        ...prev,
        energy: data.energy ?? prev.energy ?? "",
        sugar: data.sugar ?? prev.sugar ?? "",
        fat: data.fat ?? prev.fat ?? "",
        satFat: data.saturated_fat ?? data.satFat ?? prev.satFat ?? "",
        sodium: data.sodium ?? prev.sodium ?? "",
        fiber: data.fiber ?? prev.fiber ?? "",
        protein: data.protein ?? prev.protein ?? "",
      }));
    } catch (err) {
      console.error(err);
      onError?.("OCR failed. Try a clearer nutrition label image or enter values manually.");
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    handleUpload(event.dataTransfer.files?.[0]);
  };

  return (
    <div>
      <div
        className={`cursor-pointer rounded-3xl border-2 border-dashed p-6 text-center transition ${
          dragActive
            ? "border-emerald-300 bg-emerald-400/10"
            : "border-white/15 bg-slate-950/45 hover:border-emerald-400/60 hover:bg-emerald-400/5"
        }`}
        onDrop={onDrop}
        onDragOver={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragActive(false);
        }}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => handleUpload(event.target.files?.[0])}
        />

        <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-emerald-400/10 text-3xl ring-1 ring-emerald-400/20">
          ⬆️
        </div>
        <h3 className="mt-4 text-lg font-black text-white">Upload nutrition label</h3>
        <p className="mt-1 text-sm text-slate-400">Drag and drop an image, or click to browse</p>
        <p className="mt-3 text-xs text-slate-500">Best results: clear photo, straight label, good lighting</p>

        {fileName && (
          <div className="mt-4 rounded-2xl bg-white/5 px-3 py-2 text-sm font-semibold text-emerald-300 ring-1 ring-white/10">
            {loading ? "Extracting values..." : fileName}
          </div>
        )}
      </div>

      {loading && (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-emerald-400" />
        </div>
      )}
    </div>
  );
}

export default OCRUpload;
