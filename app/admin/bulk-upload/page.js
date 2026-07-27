"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Papa from "papaparse";
import { UploadIcon, CheckIcon, BoxIcon } from "@/components/icons";

const TEMPLATE_HEADERS = [
  "title",
  "description",
  "category",
  "subcategory",
  "price",
  "comparePrice",
  "images",
  "sizes",
  "colors",
  "stock",
  "sku",
  "tags",
  "featured",
  "active",
];

const TEMPLATE_ROW = [
  "Oversized Wool Blend Coat",
  "A relaxed double-faced wool coat with a concealed placket.",
  "women",
  "Coats",
  "6499",
  "8999",
  "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=900|https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900",
  "S|M|L|XL",
  "Camel|Charcoal",
  "24",
  "SG-COAT-001",
  "winter|wool|outerwear",
  "true",
  "true",
];

export default function BulkUploadPage() {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState("");
  const [csvText, setCsvText] = useState("");
  const [preview, setPreview] = useState([]);
  const [parseError, setParseError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [dragging, setDragging] = useState(false);

  function handleFile(file) {
    if (!file) return;
    if (!/\.csv$/i.test(file.name)) {
      setParseError("Please choose a .csv file.");
      return;
    }

    setParseError("");
    setResult(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = String(e.target.result || "");
      setCsvText(text);

      const parsed = Papa.parse(text.trim(), {
        header: true,
        skipEmptyLines: "greedy",
        transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_"),
      });

      if (!parsed.data?.length) {
        setParseError("No data rows found in that file.");
        setPreview([]);
        return;
      }
      setPreview(parsed.data.slice(0, 5));
    };
    reader.readAsText(file);
  }

  async function upload() {
    if (!csvText.trim()) return;
    setUploading(true);
    setResult(null);

    const res = await fetch("/api/products/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv: csvText }),
    });
    const data = await res.json();

    setUploading(false);
    if (!res.ok) {
      setParseError(data.error || "Upload failed.");
      return;
    }
    setResult(data);
  }

  function downloadTemplate() {
    const csv = Papa.unparse({
      fields: TEMPLATE_HEADERS,
      data: [TEMPLATE_ROW],
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sigma-product-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function reset() {
    setFileName("");
    setCsvText("");
    setPreview([]);
    setResult(null);
    setParseError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="mx-auto max-w-5xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalogue</p>
          <h1 className="font-display mt-2 text-4xl">Bulk product upload</h1>
          <p className="mt-2 max-w-lg text-[0.88rem] text-muted">
            Import an entire collection from a CSV. Rows are matched on slug —
            existing products are updated, new ones are created.
          </p>
        </div>
        <button onClick={downloadTemplate} className="btn btn-outline py-3">
          Download template
        </button>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {/* dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className={`cursor-pointer border-2 border-dashed bg-white px-6 py-14 text-center transition-colors ${
              dragging ? "border-ink bg-paper-2" : "border-line hover:border-ink"
            }`}
          >
            <UploadIcon className="mx-auto h-8 w-8 text-muted" />
            <p className="mt-4 text-[0.95rem]">
              {fileName || "Drop your CSV here, or click to browse"}
            </p>
            <p className="mt-2 text-[0.78rem] text-muted">
              .csv up to a few thousand rows
            </p>
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>

          {parseError && (
            <p className="border border-red-200 bg-red-50 p-4 text-[0.85rem] text-red-700">
              {parseError}
            </p>
          )}

          {/* preview */}
          {preview.length > 0 && !result && (
            <section className="border border-line bg-white">
              <h2 className="border-b border-line px-5 py-4 text-[0.78rem] uppercase tracking-[0.16em]">
                Preview — first {preview.length} rows
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[0.8rem]">
                  <thead>
                    <tr className="border-b border-line text-[0.66rem] uppercase tracking-[0.12em] text-muted">
                      {Object.keys(preview[0]).slice(0, 6).map((h) => (
                        <th key={h} className="whitespace-nowrap px-4 py-2.5 font-normal">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {preview.map((row, i) => (
                      <tr key={i}>
                        {Object.keys(preview[0]).slice(0, 6).map((h) => (
                          <td key={h} className="max-w-[200px] truncate px-4 py-2.5">
                            {row[h]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap gap-3 border-t border-line p-5">
                <button
                  onClick={upload}
                  disabled={uploading}
                  className="btn btn-primary"
                >
                  {uploading ? "Importing…" : "Import products"}
                </button>
                <button onClick={reset} className="btn btn-outline">
                  Choose another file
                </button>
              </div>
            </section>
          )}

          {/* result */}
          {result && (
            <section className="border border-line bg-white p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-white">
                  <CheckIcon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl">Import complete</h2>
                  <p className="text-[0.82rem] text-muted">
                    {result.totalRows} rows processed
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                {[
                  ["Created", result.created],
                  ["Updated", result.updated],
                  ["Failed", result.failed],
                ].map(([label, value]) => (
                  <div key={label} className="border border-line py-4">
                    <p className="font-display text-3xl">{value}</p>
                    <p className="mt-1 text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                      {label}
                    </p>
                  </div>
                ))}
              </div>

              {result.errors?.length > 0 && (
                <div className="mt-6">
                  <p className="text-[0.78rem] uppercase tracking-[0.14em] text-muted">
                    Skipped rows
                  </p>
                  <ul className="mt-3 max-h-48 space-y-1.5 overflow-y-auto text-[0.82rem] text-red-700">
                    {result.errors.map((e, i) => (
                      <li key={i}>
                        Line {e.line}: {e.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/admin/products" className="btn btn-primary">
                  <BoxIcon className="h-4 w-4" />
                  View products
                </Link>
                <button onClick={reset} className="btn btn-outline">
                  Import another file
                </button>
              </div>
            </section>
          )}
        </div>

        {/* guide */}
        <aside className="space-y-6">
          <section className="border border-line bg-white p-5">
            <h2 className="text-[0.78rem] uppercase tracking-[0.16em]">
              CSV columns
            </h2>
            <ul className="mt-4 space-y-2.5 text-[0.82rem]">
              {[
                ["title", "required — product name"],
                ["price", "required — number, no symbols"],
                ["category", "required — women / men / accessories / footwear"],
                ["images", "URLs separated by | or ,"],
                ["sizes / colors / tags", "separated by | or ,"],
                ["stock", "number, defaults to 0"],
                ["comparePrice", "MRP for the strike-through price"],
                ["featured / active", "true or false"],
                ["sku, subcategory, description", "optional"],
              ].map(([col, note]) => (
                <li key={col} className="flex gap-2">
                  <code className="shrink-0 bg-paper-2 px-1.5 py-0.5 text-[0.74rem]">
                    {col}
                  </code>
                  <span className="text-muted">{note}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="border border-line bg-white p-5 text-[0.82rem] text-muted">
            <h2 className="text-[0.78rem] uppercase tracking-[0.16em] text-ink">
              Good to know
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-4">
              <li>Column headers are case-insensitive.</li>
              <li>
                A row with an existing slug updates that product instead of
                duplicating it.
              </li>
              <li>Rows with a missing title, price or category are skipped and reported.</li>
              <li>Images must be public URLs — any HTTPS host works.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
