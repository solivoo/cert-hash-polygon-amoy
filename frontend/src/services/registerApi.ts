/**
 * Registra un hash vía API del municipio (clave en servidor, no en el navegador).
 * En desarrollo, con proxy de Vite, base puede quedar vacía y usar ruta relativa /api/...
 */
export async function registerHashViaApi(
  hash: `0x${string}`,
  apiKey: string,
): Promise<{ txHash: string; blockNumber?: number; operatorAddress?: string }> {
  const rawBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";
  const path = "/api/certificates/register";
  const url = rawBase ? `${rawBase}${path}` : path;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({ hash }),
  });

  const data = (await res.json()) as {
    error?: string;
    txHash?: string;
    blockNumber?: number;
    operatorAddress?: string;
  };

  if (!res.ok) {
    throw new Error(data.error ?? `Error HTTP ${res.status}`);
  }

  if (!data.txHash) {
    throw new Error("Respuesta inválida del servidor");
  }

  return {
    txHash: data.txHash,
    blockNumber: data.blockNumber,
    operatorAddress: data.operatorAddress,
  };
}

/** Consulta auditoría por hash en el backend. */
export async function findAuditByHash(hash: `0x${string}`): Promise<{
  txHash: string;
  status: string;
  createdAt: string;
  operatorAddress: string;
}> {
  const rawBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";
  const path = `/api/certificates/${hash}`;
  const url = rawBase ? `${rawBase}${path}` : path;
  const res = await fetch(url);
  const data = (await res.json()) as {
    error?: string;
    audit?: { txHash: string; status: string; createdAt: string; operatorAddress: string };
  };
  if (!res.ok || !data.audit) {
    throw new Error(data.error ?? `Error HTTP ${res.status}`);
  }
  return data.audit;
}

/** Consulta auditoría por txHash en el backend. */
export async function findAuditByTxHash(txHash: `0x${string}`): Promise<{
  txHash: string;
  status: string;
  createdAt: string;
  operatorAddress: string;
  certificateHash: string;
}> {
  const rawBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";
  const path = `/api/certificates/tx/${txHash}`;
  const url = rawBase ? `${rawBase}${path}` : path;
  const res = await fetch(url);
  const data = (await res.json()) as {
    error?: string;
    audit?: {
      txHash: string;
      status: string;
      createdAt: string;
      operatorAddress: string;
      certificateHash: string;
    };
  };
  if (!res.ok || !data.audit) {
    throw new Error(data.error ?? `Error HTTP ${res.status}`);
  }
  return data.audit;
}
