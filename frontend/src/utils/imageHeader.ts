// Hand-written image header reader (spec 005 AC-005-03, ASM-005-06: no dependency).

/** Format and pixel size read from an image file header. */
export interface ImageHeader {
  format: "png" | "jpeg";
  width: number;
  height: number;
}

/** PNG file signature (8 bytes). */
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;

/** JPEG start-of-frame markers SOF0 … SOF15, without DHT (0xc4), JPG (0xc8) and DAC (0xcc). */
const JPEG_SOF_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf
]);

/**
 * Reads a 16-bit big-endian number.
 *
 * @param bytes - File bytes.
 * @param offset - Position of the first byte.
 * @returns The number.
 */
function readUint16(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] << 8) | bytes[offset + 1];
}

/**
 * Reads a 32-bit big-endian number.
 *
 * @param bytes - File bytes.
 * @param offset - Position of the first byte.
 * @returns The number.
 */
function readUint32(bytes: Uint8Array, offset: number): number {
  return readUint16(bytes, offset) * 0x10000 + readUint16(bytes, offset + 2);
}

/**
 * Reads the size of a PNG from its IHDR chunk, which always follows the signature.
 *
 * @param bytes - File bytes.
 * @returns The header, or `null` when the bytes are not a complete PNG header.
 */
function readPngHeader(bytes: Uint8Array): ImageHeader | null {
  if (bytes.length < 24 || PNG_SIGNATURE.some((value, index) => bytes[index] !== value)) {
    return null;
  }
  const chunkType = String.fromCharCode(...bytes.slice(12, 16));
  if (chunkType !== "IHDR") return null;
  return { format: "png", width: readUint32(bytes, 16), height: readUint32(bytes, 20) };
}

/**
 * Reads the size of a JPEG from its first start-of-frame (SOFn) segment, walking the segments
 * after the SOI marker.
 *
 * @param bytes - File bytes.
 * @returns The header, or `null` when there is no complete SOFn segment.
 */
function readJpegHeader(bytes: Uint8Array): ImageHeader | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    const marker = bytes[offset + 1];
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    const length = readUint16(bytes, offset + 2);
    if (JPEG_SOF_MARKERS.has(marker)) {
      if (offset + 9 > bytes.length) return null;
      return {
        format: "jpeg",
        width: readUint16(bytes, offset + 7),
        height: readUint16(bytes, offset + 5)
      };
    }
    offset += 2 + length;
  }
  return null;
}

/**
 * Reads the format and pixel size of a PNG or JPEG file from its header bytes.
 *
 * @param bytes - The file bytes (the first few hundred are enough for PNG; JPEG needs every
 *   segment up to the frame header).
 * @returns The format and size, or `null` for any other or truncated file.
 */
export function readImageHeader(bytes: Uint8Array): ImageHeader | null {
  return readPngHeader(bytes) ?? readJpegHeader(bytes);
}
