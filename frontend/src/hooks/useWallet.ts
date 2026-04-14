import { useCallback, useEffect, useState } from "react";

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
};

function getEthereum(): EthereumProvider | undefined {
  return (window as unknown as { ethereum?: EthereumProvider }).ethereum;
}

export function useWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshAccounts = useCallback(async () => {
    const eth = getEthereum();
    if (!eth) {
      setAddress(null);
      return;
    }
    try {
      const accounts = (await eth.request({ method: "eth_accounts" })) as string[];
      setAddress(accounts[0] ?? null);
    } catch {
      setAddress(null);
    }
  }, []);

  useEffect(() => {
    void refreshAccounts();
    const eth = getEthereum();
    if (!eth?.on) return;
    const handler = () => void refreshAccounts();
    eth.on("accountsChanged", handler);
    return () => {
      eth.removeListener?.("accountsChanged", handler);
    };
  }, [refreshAccounts]);

  const connect = useCallback(async () => {
    setError(null);
    const eth = getEthereum();
    if (!eth) {
      setError("Instala MetaMask o un navegador compatible.");
      return;
    }
    try {
      const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
      setAddress(accounts[0] ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo conectar la billetera.");
    }
  }, []);

  return { address, error, connect, refreshAccounts };
}
