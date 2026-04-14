const path = require("path");
// Siempre carga blockchain/.env aunque ejecutes el comando desde otra carpeta
require("dotenv").config({ path: path.join(__dirname, ".env") });

require("@nomicfoundation/hardhat-toolbox");

/** Clave privada sin comillas envolventes (0x + 64 hex). */
function amoyAccounts() {
  const raw = process.env.PRIVATE_KEY?.trim().replace(/^["']|["']$/g, "");
  return raw ? [raw] : [];
}

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    amoy: {
      url: process.env.AMOY_RPC_URL || "https://rpc-amoy.polygon.technology",
      accounts: amoyAccounts(),
      chainId: 80002,
    },
  },
  etherscan: {
    apiKey: {
      amoy: process.env.POLYGONSCAN_API_KEY || "",
    },
    customChains: [
      {
        network: "amoy",
        chainId: 80002,
        urls: {
          apiURL: "https://api-amoy.polygonscan.com/api",
          browserURL: "https://amoy.polygonscan.com",
        },
      },
    ],
  },
};
