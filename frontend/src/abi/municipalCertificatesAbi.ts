/** ABI mínimo del contrato MunicipalCertificates (solo verificación en cliente). */
export const municipalCertificatesAbi = [
  "function verify(bytes32 _hash) view returns (bool)",
  "function certificateExists(bytes32) view returns (bool)",
] as const;
