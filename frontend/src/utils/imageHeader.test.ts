import { describe, expect, it } from "vitest";
import { readImageHeader } from "./imageHeader";

/** PNG file signature. */
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/**
 * Writes a 32-bit big-endian number as 4 bytes.
 *
 * @param value - The number.
 * @returns Its bytes.
 */
function uint32(value: number): number[] {
  return [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
}

/**
 * Writes a 16-bit big-endian number as 2 bytes.
 *
 * @param value - The number.
 * @returns Its bytes.
 */
function uint16(value: number): number[] {
  return [(value >>> 8) & 0xff, value & 0xff];
}

/**
 * Builds the first bytes of a PNG file: signature and IHDR chunk.
 *
 * @param width - Image width.
 * @param height - Image height.
 * @returns The header bytes.
 */
function pngHeader(width: number, height: number): Uint8Array {
  const ihdr = [...uint32(13), ...[0x49, 0x48, 0x44, 0x52], ...uint32(width), ...uint32(height)];
  return Uint8Array.from([...PNG_SIGNATURE, ...ihdr, 8, 6, 0, 0, 0, ...uint32(0)]);
}

/**
 * Builds the first bytes of a JPEG file: SOI, an APP0 segment, then a start-of-frame segment.
 *
 * @param sofMarker - The SOFn marker byte (0xc0 baseline, 0xc2 progressive, …).
 * @param width - Image width.
 * @param height - Image height.
 * @returns The header bytes.
 */
function jpegHeader(sofMarker: number, width: number, height: number): Uint8Array {
  const app0 = [0xff, 0xe0, ...uint16(16), 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0];
  const sof = [0xff, sofMarker, ...uint16(17), 8, ...uint16(height), ...uint16(width), 3];
  return Uint8Array.from([0xff, 0xd8, ...app0, ...sof, ...new Array<number>(9).fill(0)]);
}

describe("AC-005-03 readImageHeader reads the format and size by hand", () => {
  it("AC-005-03 a PNG gives its IHDR width and height", () => {
    expect(readImageHeader(pngHeader(1200, 630))).toEqual({
      format: "png",
      width: 1200,
      height: 630
    });
  });

  it.each([
    ["c0", 0xc0],
    ["c2", 0xc2]
  ])("AC-005-03 a JPEG with SOF marker 0x%s gives its size", (_hex, marker) => {
    expect(readImageHeader(jpegHeader(marker, 1200, 630))).toEqual({
      format: "jpeg",
      width: 1200,
      height: 630
    });
  });

  it("AC-005-03 a DHT segment (0xc4) is skipped, not read as a frame", () => {
    const dht = [0xff, 0xc4, ...uint16(4), 0, 0];
    const bytes = jpegHeader(0xc0, 640, 480);
    const withDht = Uint8Array.from([0xff, 0xd8, ...dht, ...bytes.slice(2)]);
    expect(readImageHeader(withDht)).toEqual({ format: "jpeg", width: 640, height: 480 });
  });

  it("AC-005-03 unknown, empty or truncated bytes give null", () => {
    expect(readImageHeader(Uint8Array.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]))).toBeNull();
    expect(readImageHeader(new Uint8Array())).toBeNull();
    expect(readImageHeader(pngHeader(1200, 630).slice(0, 20))).toBeNull();
    expect(readImageHeader(jpegHeader(0xc0, 1200, 630).slice(0, 24))).toBeNull();
  });

  it("AC-005-03 a JPEG cut one byte short of the frame width gives null", () => {
    // The SOF segment starts at byte 20, so its width ends at byte 28 (offset + 9).
    expect(readImageHeader(jpegHeader(0xc0, 1200, 630).slice(0, 28))).toBeNull();
  });

  it("AC-005-03 an FF fill byte before a marker is skipped", () => {
    const bytes = jpegHeader(0xc0, 800, 600);
    const withFill = Uint8Array.from([...bytes.slice(0, 20), 0xff, ...bytes.slice(20)]);
    expect(readImageHeader(withFill)).toEqual({ format: "jpeg", width: 800, height: 600 });
  });

  it("AC-005-03 a PNG whose first chunk is not IHDR gives null", () => {
    const bytes = pngHeader(1200, 630);
    bytes.set([0x49, 0x44, 0x41, 0x54], 12);
    expect(readImageHeader(bytes)).toBeNull();
  });

  it("AC-005-03 a non-FF byte where a marker is expected gives null", () => {
    const bytes = jpegHeader(0xc0, 1200, 630);
    bytes[20] = 0x00;
    expect(readImageHeader(bytes)).toBeNull();
  });

  it("AC-005-03 a JPEG whose segments end with no frame header gives null", () => {
    expect(readImageHeader(jpegHeader(0xc0, 1200, 630).slice(0, 20))).toBeNull();
  });
});
