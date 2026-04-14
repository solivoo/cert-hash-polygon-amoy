import { useState } from "react";
import { RegisterCertificateForm } from "./components/RegisterCertificateForm";
import { VerifyCertificateForm } from "./components/VerifyCertificateForm";
import { useWallet } from "./hooks/useWallet";
import { switchToAmoy } from "./utils/amoy";

export function App() {
  const { address, error, connect } = useWallet();
  const [tab, setTab] = useState<"verify" | "issue">("verify");
  const [netError, setNetError] = useState<string | null>(null);

  const apiBase = import.meta.env.VITE_API_BASE_URL ?? "";

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-4">
          <h1 className="text-xl font-bold text-slate-900">Firma</h1>
          <div className="flex flex-wrap items-center gap-2">

            <button
              type="button"
              onClick={() => {
                setNetError(null);
                void switchToAmoy().catch((e) =>
                  setNetError(e instanceof Error ? e.message : "No se pudo cambiar a Amoy"),
                );
              }}
              className="rounded-md border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-800 hover:bg-indigo-100"
            >
              Polygon Amoy
            </button>

            <button
              type="button"
              onClick={() => void connect()}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              {address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "Conectar MetaMask"}
            </button>
          </div>
        </div>
        {(error || netError) && (
          <p className="mx-auto max-w-3xl px-4 pb-2 text-sm text-red-600">{error ?? netError}</p>
        )}
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="mb-4 text-slate-600">
          MVP: el municipio registra el SHA-256 del PDF on-chain; el ciudadano verifica el mismo archivo contra
          Polygon Amoy. Contrato en{" "}
          <code className="rounded bg-slate-200 px-1">frontend/.env</code> → <code className="rounded bg-slate-200 px-1">VITE_CONTRACT_ADDRESS</code>.
        </p>
        <div className="mb-6 flex gap-2 border-b border-slate-200 pb-2">
          <button
            type="button"
            onClick={() => setTab("verify")}
            className={`rounded-t-md px-4 py-2 text-sm font-medium ${
              tab === "verify" ? "bg-white text-indigo-700 ring-1 ring-slate-200" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Verificar (ciudadano)
          </button>
          <button
            type="button"
            onClick={() => setTab("issue")}
            className={`rounded-t-md px-4 py-2 text-sm font-medium ${
              tab === "issue" ? "bg-white text-amber-800 ring-1 ring-slate-200" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Emitir registro (municipio)
          </button>
        </div>
        {tab === "verify" ? <VerifyCertificateForm /> : <RegisterCertificateForm apiBaseHint={apiBase || "proxy /api → localhost:3001"} />}
      </main>
    </div>
  );
}
