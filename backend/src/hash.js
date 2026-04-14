/** Valida formato bytes32 en hex (0x + 64 caracteres hex). */
export function isBytes32Hex(value) {
  return typeof value === "string" && /^0x[a-fA-F0-9]{64}$/.test(value);
}
