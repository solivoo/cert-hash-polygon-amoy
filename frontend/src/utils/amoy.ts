/** Chain ID de Polygon Amoy (80002) en hex para wallet_switchEthereumChain. */
const AMOY_CHAIN_ID_HEX = "0x13882";

/**
 * Cambia MetaMask a Polygon Amoy; si la red no existe, la añade (EIP-3085).
 */
export async function switchToAmoy(): Promise<void> {
  const eth = window.ethereum;
  if (!eth) {
    throw new Error("MetaMask u otro proveedor EIP-1193 no detectado.");
  }
  try {
    await eth.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: AMOY_CHAIN_ID_HEX }],
    });
  } catch (e: unknown) {
    const code = typeof e === "object" && e !== null && "code" in e ? (e as { code?: number }).code : undefined;
    if (code === 4902) {
      await eth.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: AMOY_CHAIN_ID_HEX,
            chainName: "Polygon Amoy",
            nativeCurrency: { name: "POL", symbol: "POL", decimals: 18 },
            rpcUrls: ["https://rpc-amoy.polygon.technology"],
            blockExplorerUrls: ["https://amoy.polygonscan.com"],
          },
        ],
      });
      return;
    }
    throw e;
  }
}
