const hre = require("hardhat");

/**
 * Registra un hash on-chain usando la cuenta configurada en la red (mismo owner que desplegó).
 * Variables: CONTRACT_ADDRESS, CERT_HASH (bytes32 hex 0x + 64 caracteres).
 */
async function main() {
  const hash = process.env.CERT_HASH;
  const contractAddr = process.env.CONTRACT_ADDRESS;

  if (!hash || !/^0x[a-fA-F0-9]{64}$/.test(hash)) {
    console.error("Define CERT_HASH=0x... (64 hex) en .env o en el entorno.");
    process.exit(1);
  }
  if (!contractAddr || !/^0x[a-fA-F0-9]{40}$/.test(contractAddr)) {
    console.error("Define CONTRACT_ADDRESS con la dirección del contrato desplegado.");
    process.exit(1);
  }

  const signers = await hre.ethers.getSigners();
  const signer = signers[0];
  if (!signer) {
    console.error(
      "No hay cuenta: añade PRIVATE_KEY en blockchain/.env (misma cuenta owner del contrato).",
    );
    process.exit(1);
  }
  console.log("Registrando con:", signer.address);

  const MunicipalCertificates = await hre.ethers.getContractFactory("MunicipalCertificates");
  const contract = MunicipalCertificates.attach(contractAddr).connect(signer);

  const tx = await contract.registerCertificate(hash);
  console.log("Transacción enviada:", tx.hash);
  await tx.wait();
  console.log("Hash registrado:", hash);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
