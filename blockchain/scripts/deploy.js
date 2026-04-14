const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const hre = require("hardhat");

async function main() {
  const signers = await hre.ethers.getSigners();
  const deployer = signers[0];
  if (!deployer?.address) {
    const hasKey = Boolean(process.env.PRIVATE_KEY?.trim());
    throw new Error(
      hasKey
        ? "PRIVATE_KEY está en .env pero Hardhat no obtuvo firmantes. Revisa que sea 0x + 64 hex válidos (sin espacios raros)."
        : "Falta PRIVATE_KEY en blockchain/.env (ej. PRIVATE_KEY=0x...). Sin eso la red amoy no tiene cuentas.",
    );
  }
  console.log("Desplegando con la cuenta:", deployer.address);

  const MunicipalCertificates = await hre.ethers.getContractFactory("MunicipalCertificates");
  const municipalCertificates = await MunicipalCertificates.deploy(deployer.address);

  await municipalCertificates.waitForDeployment();
  const address = await municipalCertificates.getAddress();

  console.log("MunicipalCertificates desplegado en:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
