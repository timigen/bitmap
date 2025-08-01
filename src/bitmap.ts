import { BinaryDataWriter } from "./writer-interface";
import { BufferWriter } from "./buffer-writer";

export function createBMP(pixels: [number, number, number][][]): Buffer {
  const height = pixels.length;
  if (height === 0) throw new Error("Pixel array must have at least one row");

  const width = pixels[0].length;
  if (!pixels.every((row) => row.length === width)) {
    throw new Error("All rows must be the same width");
  }

  const bytesPerPixel = 3;
  const rowSize = Math.ceil((bytesPerPixel * width) / 4) * 4;
  const pixelArraySize = rowSize * height;
  const fileSize = 54 + pixelArraySize;

  // Use the improved BufferWriter with method chaining and static factory
  const writer = BufferWriter.withSize(fileSize);

  // Chain all the write operations for a more fluent API
  writeBMPHeader(writer, fileSize);
  writeDIBHeader(writer, width, height, pixelArraySize);
  writePixelData(writer, pixels, width, height, rowSize);

  return writer.getBuffer() as Buffer;
}

function writeBMPHeader(writer: BinaryDataWriter, fileSize: number): void {
  writer
    .writeFixedString("BM", 2, "ascii") // Signature - use fixed string for exact 2 bytes
    .writeUInt32LE(fileSize) // File size
    .writeUInt32LE(0) // Reserved
    .writeUInt32LE(54); // Pixel data offset
}

function writeDIBHeader(
  writer: BinaryDataWriter,
  width: number,
  height: number,
  imageSize: number,
): void {
  writer
    .writeUInt32LE(40) // DIB header size
    .writeInt32LE(width) // Image width
    .writeInt32LE(height) // Image height
    .writeUInt16LE(1) // Color planes
    .writeUInt16LE(24) // Bits per pixel (RGB)
    .writeUInt32LE(0) // No compression
    .writeUInt32LE(imageSize) // Image size
    .writeInt32LE(2835) // X pixels per meter (~72 DPI)
    .writeInt32LE(2835) // Y pixels per meter
    .writeUInt32LE(0) // Colors in palette
    .writeUInt32LE(0); // Important colors
}

function writePixelData(
  writer: BinaryDataWriter,
  pixels: [number, number, number][][],
  width: number,
  height: number,
  rowSize: number,
): void {
  const bytesPerPixel = 3;

  // BMP stores pixels bottom-to-top, so iterate from last row to first
  for (let y = height - 1; y >= 0; y--) {
    const row = pixels[y];
    let rowBytes = 0;

    // Write pixel data for this row
    for (let x = 0; x < width; x++) {
      const [r, g, b] = row[x];
      // BMP stores pixels in BGR format
      writer.writeUInt8(b).writeUInt8(g).writeUInt8(r);
      rowBytes += bytesPerPixel;
    }

    // Add padding to align row to 4-byte boundary
    const padding = rowSize - rowBytes;
    if (padding > 0) {
      writer.writeZeros(padding);
    }
  }
}
