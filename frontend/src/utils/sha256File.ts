import CryptoJS from "crypto-js";

/** Convierte ArrayBuffer a WordArray de crypto-js para archivos de cualquier tamaño. */
function arrayBufferToWordArray(buffer: ArrayBuffer): CryptoJS.lib.WordArray {
  const u8 = new Uint8Array(buffer);
  const words: number[] = [];
  for (let i = 0; i < u8.length; i += 1) {
    const w = i >>> 2;
    const prev = words[w] ?? 0;
    words[w] = prev | (u8[i]! << (24 - (i % 4) * 8));
  }
  return CryptoJS.lib.WordArray.create(words, u8.length);
}

/**
 * Calcula SHA-256 del archivo y devuelve bytes32 en formato hex con prefijo 0x (64 caracteres hex).
 */
export async function computeSha256Bytes32(file: File): Promise<`0x${string}`> {
  const buffer = await file.arrayBuffer();
  const wordArray = arrayBufferToWordArray(buffer);
  const hash = CryptoJS.SHA256(wordArray);
  const hex = hash.toString(CryptoJS.enc.Hex);
  return `0x${hex}` as `0x${string}`;
}
