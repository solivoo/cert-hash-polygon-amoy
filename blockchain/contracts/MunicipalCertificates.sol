// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MunicipalCertificates
 * @notice Registro on-chain de hashes SHA-256 de certificados municipales en PDF.
 * @dev Solo el propietario (municipio) puede registrar nuevos hashes. Cualquiera puede verificar.
 */
contract MunicipalCertificates is Ownable {
    /// @notice Indica si un hash de certificado fue registrado por el municipio.
    mapping(bytes32 => bool) public certificateExists;

    /// @notice Emitido cuando se registra un nuevo hash de certificado.
    event CertificateRegistered(bytes32 indexed certificateHash, address indexed issuer);

    /**
     * @param initialOwner Dirección del municipio (propietario del contrato).
     */
    constructor(address initialOwner) Ownable(initialOwner) {}

    /**
     * @notice Registra el hash de un certificado en la blockchain.
     * @param hash Hash SHA-256 del archivo PDF (32 bytes).
     */
    function registerCertificate(bytes32 hash) external onlyOwner {
        require(!certificateExists[hash], "Certificado ya registrado");
        certificateExists[hash] = true;
        emit CertificateRegistered(hash, msg.sender);
    }

    /**
     * @notice Verifica si un hash corresponde a un certificado emitido oficialmente.
     * @param _hash Hash SHA-256 a comprobar.
     * @return Válido si el hash está registrado.
     */
    function verify(bytes32 _hash) external view returns (bool) {
        return certificateExists[_hash];
    }
}
