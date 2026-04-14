/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONTRACT_ADDRESS: string;
  /** Base URL del backend (ej. http://localhost:3001). Vacío = misma origen / proxy en dev. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Proveedor EIP-1193 (MetaMask, etc.) */
interface Window {
  ethereum?: import("ethers").Eip1193Provider;
}
