import { BrowserProvider, Contract } from "ethers";
import { municipalCertificatesAbi } from "../abi/municipalCertificatesAbi";

const AMOY_CHAIN_ID = 80002n;

function getContractAddress(): string {
  const addr = import.meta.env.VITE_CONTRACT_ADDRESS;
  if (!addr || !/^0x[a-fA-F0-9]{40}$/.test(addr)) {
    throw new Error(
      "Configura VITE_CONTRACT_ADDRESS en .env con la dirección del contrato desplegado en Amoy.",
    );
  }
  return addr;
}

/** Verifica en cadena si el hash está registrado (llama a verify). */
export async function verifyCertificateHash(hashBytes32: `0x${string}`): Promise<boolean> {
  const eth = window.ethereum;
  if (!eth) {
    throw new Error("MetaMask u otro proveedor EIP-1193 no detectado.");
  }
  const provider = new BrowserProvider(eth);
  const signer = await provider.getSigner();
  const network = await provider.getNetwork();
  if (network.chainId !== AMOY_CHAIN_ID) {
    throw new Error(
      `Red incorrecta: conecta la billetera a Polygon Amoy (chainId ${AMOY_CHAIN_ID}). Actual: ${network.chainId}.`,
    );
  }
  const contract = new Contract(getContractAddress(), municipalCertificatesAbi, signer);
  const verifyFn = contract.getFunction("verify");
  const ok = (await verifyFn.staticCall(hashBytes32)) as boolean;
  return ok;
}
