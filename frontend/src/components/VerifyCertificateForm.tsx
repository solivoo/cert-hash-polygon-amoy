import { useState } from "react";
import { computeSha256Bytes32 } from "../utils/sha256File";
import { verifyCertificateHash } from "../services/contract";

export function VerifyCertificateForm() {
  const [file, setFile] = useState<File | null>(null);
  const [hashPreview, setHashPreview] = useState<string | null>(null);
  const [result, setResult] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setFile(f ?? null);
    setHashPreview(null);
    setResult(null);
    setMessage(null);
  };

  const onVerify = async () => {
    if (!file) {
      setMessage("Selecciona un archivo PDF u otro documento.");
      return;
    }
    setLoading(true);
    setMessage(null);
    setResult(null);
    try {
      const hash = await computeSha256Bytes32(file);
      setHashPreview(hash);
      const ok = await verifyCertificateHash(hash);
      setResult(ok);
      setMessage(ok ? "El certificado coincide con un registro municipal." : "Hash no encontrado en el registro.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Error al verificar.");
      setHashPreview(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-800">Verificar autenticidad</h2>
      <p className="mb-4 text-sm text-slate-600">
        Sube el archivo del certificado. Se calcula SHA-256 en el navegador y se consulta el contrato en Polygon
        Amoy.
      </p>
      <label className="mb-4 block">
        <span className="mb-1 block text-sm font-medium text-slate-700">Archivo</span>
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={onFileChange}
          className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
        />
      </label>
      <button
        type="button"
        onClick={() => void onVerify()}
        disabled={loading || !file}
        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Verificando…" : "Verificar en blockchain"}
      </button>
      {hashPreview && (
        <p className="mt-4 break-all font-mono text-xs text-slate-500">
          SHA-256 (bytes32): {hashPreview}
        </p>
      )}
      {result !== null && (
        <p
          className={`mt-2 text-sm font-medium ${result ? "text-emerald-700" : "text-amber-700"}`}
          role="status"
        >
          {result ? "Auténtico (registrado)" : "No auténtico o no registrado"}
        </p>
      )}
      {message && <p className="mt-2 text-sm text-slate-700">{message}</p>}
    </div>
  );
}
