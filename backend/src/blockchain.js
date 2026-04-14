import { ethers } from "ethers";

const ABI = ["function registerCertificate(bytes32 hash) external"];

/**
 * Envía registerCertificate al contrato con la clave del municipio (servidor).
 * Requiere MUNICIPAL_PRIVATE_KEY, CONTRACT_ADDRESS y red Amoy.
 */
export async function registerCertificateOnChain(hash) {
  const pk = process.env.MUNICIPAL_PRIVATE_KEY;
  const rpc = process.env.AMOY_RPC_URL || "https://rpc-amoy.polygon.technology";
  const contractAddr = process.env.CONTRACT_ADDRESS;

  if (!pk) {
    throw new Error("MUNICIPAL_PRIVATE_KEY no configurada");
  }
  if (!contractAddr || !/^0x[a-fA-F0-9]{40}$/.test(contractAddr)) {
    throw new Error("CONTRACT_ADDRESS inválida o ausente");
  }

  const provider = new ethers.JsonRpcProvider(rpc);
  const wallet = new ethers.Wallet(pk, provider);
  const contract = new ethers.Contract(contractAddr, ABI, wallet);

  const tx = await contract.registerCertificate(hash);
  const receipt = await tx.wait();

  return {
    txHash: tx.hash,
    blockNumber: receipt.blockNumber,
    operatorAddress: wallet.address,
  };
}
