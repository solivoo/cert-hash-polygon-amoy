import { useState } from "react";
import { computeSha256Bytes32 } from "../utils/sha256File";
import { findAuditByHash, findAuditByTxHash, registerHashViaApi } from "../services/registerApi";

const HEX64 = /^0x[a-fA-F0-9]{64}$/;

interface RegisterCertificateFormProps {
  /** URL base opcional (por defecto env o mismo origen con proxy). */
  apiBaseHint?: string;
}

export function RegisterCertificateForm({ apiBaseHint }: RegisterCertificateFormProps) {
  const [mode, setMode] = useState<"file" | "paste">("file");
  const [file, setFile] = useState<File | null>(null);
  const [pasted, setPasted] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [hashPreview, setHashPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [operatorAddress, setOperatorAddress] = useState<string | null>(null);
  const [lookupHash, setLookupHash] = useState("");
  const [lookupMode, setLookupMode] = useState<"certificateHash" | "txHash">("certificateHash");

  const resolveHash = async (): Promise<`0x${string}` | null> => {
    if (mode === "paste") {
      const t = pasted.trim();
      if (!HEX64.test(t)) {
        setMessage("Pega un hash bytes32 completo (0x + 64 hex).");
        return null;
      }
      return t as `0x${string}`;
    }
    if (!file) {
      setMessage("Selecciona el PDF del certificado.");
      return null;
    }
    const h = await computeSha256Bytes32(file);
    return h;
  };

  const onRegister = async () => {
    setMessage(null);
    setTxHash(null);
    setOperatorAddress(null);
    if (!apiKey.trim()) {
      setMessage("Introduce la API key del servidor (ADMIN_API_KEY).");
      return;
    }
    setLoading(true);
    try {
      const hash = await resolveHash();
      if (!hash) {
        return;
      }
      setHashPreview(hash);
      const { txHash: h, operatorAddress: op } = await registerHashViaApi(hash, apiKey.trim());
      setTxHash(h);
      setOperatorAddress(op ?? null);
      setMessage("Hash registrado en la blockchain.");
    } catch (err) {
      setHashPreview(null);
      setMessage(err instanceof Error ? err.message : "Error al registrar.");
    } finally {
      setLoading(false);
    }
  };

  const copyTxHash = async () => {
    if (!txHash) return;
    await navigator.clipboard.writeText(txHash);
    setMessage("Tx hash copiado al portapapeles.");
  };

  const onLookup = async () => {
    const value = lookupHash.trim();
    if (!HEX64.test(value)) {
      setMessage("Para consulta, ingresa 0x + 64 caracteres hex.");
      return;
    }
    setSearching(true);
    setMessage(null);
    try {
      if (lookupMode === "certificateHash") {
        const audit = await findAuditByHash(value as `0x${string}`);
        setTxHash(audit.txHash);
        setHashPreview(value);
        setOperatorAddress(audit.operatorAddress);
        setMessage(`Registro encontrado. Estado: ${audit.status}.`);
      } else {
        const audit = await findAuditByTxHash(value as `0x${string}`);
        setTxHash(audit.txHash);
        setHashPreview(audit.certificateHash);
        setOperatorAddress(audit.operatorAddress);
        setMessage(`Registro encontrado. Estado: ${audit.status}.`);
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "No se pudo consultar la auditoría.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-800"> Emitir registro (municipio) </h2>
      <p className="mb-4 text-sm text-slate-600">
        Calcula el SHA-256 del PDF (o pega el hash) y envía el registro al backend con la API key. La clave privada
        del municipio solo vive en el servidor.
      </p>
      {apiBaseHint && (
        <p className="mb-2 font-mono text-xs text-slate-500">API: {apiBaseHint}</p>
      )}
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setMode("file")}
          className={`rounded-md px-3 py-1.5 text-sm ${mode === "file" ? "bg-indigo-100 text-indigo-900" : "bg-slate-100 text-slate-700"}`}
        >
          Subir PDF
        </button>
        <button
          type="button"
          onClick={() => setMode("paste")}
          className={`rounded-md px-3 py-1.5 text-sm ${mode === "paste" ? "bg-indigo-100 text-indigo-900" : "bg-slate-100 text-slate-700"}`}
        >
          Pegar hash
        </button>
      </div>
      {mode === "file" ? (
        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Archivo PDF</span>
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setHashPreview(null);
              setTxHash(null);
              setMessage(null);
            }}
            className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </label>
      ) : (
        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Hash (bytes32)</span>
          <textarea
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            rows={2}
            placeholder="0x..."
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
          />
        </label>
      )}
      <label className="mb-4 block">
        <span className="mb-1 block text-sm font-medium text-slate-700">API key (x-api-key)</span>
        <input
          type="password"
          autoComplete="off"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder="La misma que ADMIN_API_KEY en el backend"
        />
      </label>
      <button
        type="button"
        onClick={() => void onRegister()}
        disabled={loading || (mode === "file" && !file) || (mode === "paste" && !pasted.trim())}
        className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Registrando…" : "Registrar hash on-chain"}
      </button>
      {hashPreview && (
        <p className="mt-4 break-all font-mono text-xs text-slate-500">SHA-256: {hashPreview}</p>
      )}
      {
        txHash && (
          <div className="mt-2 space-y-2">
            <p className="break-all font-mono text-xs text-emerald-700">Tx: {txHash}</p>
            <div className="flex flex-wrap gap-2">
              <a
                className="rounded-md border border-emerald-300 px-2 py-1 text-xs text-emerald-800 hover:bg-emerald-50"
                href={`https://amoy.polygonscan.com/tx/${txHash}`}
                target="_blank"
                rel="noreferrer"
              >
                Ver en AmoyScan
              </a>

              <button
                type="button"
                onClick={() => void copyTxHash()}
                className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
              >
                Copiar txHash
              </button>
            </div>
          </div>
        )
      }
      {
        operatorAddress && (
          <p className="mt-2 break-all font-mono text-xs text-slate-600">Operador: {operatorAddress}</p>
        )}
      <div className="mt-6 border-t border-slate-200 pt-4">
        <h3 className="mb-2 text-sm font-semibold text-slate-800">Consultar auditoría</h3>
        <div className="mb-2 flex gap-2">
          <button
            type="button"
            onClick={() => setLookupMode("certificateHash")}
            className={`rounded-md px-2 py-1 text-xs ${lookupMode === "certificateHash" ? "bg-indigo-100 text-indigo-800" : "bg-slate-100 text-slate-700"}`}
          >
            Por SHA-256 certificado
          </button>
          <button
            type="button"
            onClick={() => setLookupMode("txHash")}
            className={`rounded-md px-2 py-1 text-xs ${lookupMode === "txHash" ? "bg-indigo-100 text-indigo-800" : "bg-slate-100 text-slate-700"}`}
          >
            Por txHash
          </button>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={lookupHash}
            onChange={(e) => setLookupHash(e.target.value)}
            placeholder={
              lookupMode === "certificateHash"
                ? "0x... SHA-256 del certificado"
                : "0x... hash de transacción"
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
          />
          <button
            type="button"
            onClick={() => void onLookup()}
            disabled={searching}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {searching ? "Consultando…" : "Consultar"}
          </button>
        </div>
      </div>
      {message && <p className="mt-2 text-sm text-slate-700">{message}</p>}
    </div>
  );
}
