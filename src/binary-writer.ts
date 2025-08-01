import { BinaryDataWriter } from "./writer-interface";

export class BinaryWriter implements BinaryDataWriter {
  private view: DataView;
  private uint8: Uint8Array;
  private offset: number = 0;

  constructor(private buffer: ArrayBuffer, startOffset: number = 0) {
    if (startOffset < 0 || startOffset > buffer.byteLength) {
      throw new Error(`Invalid start offset: ${startOffset}`);
    }
    this.view = new DataView(buffer);
    this.uint8 = new Uint8Array(buffer);
    this.offset = startOffset;
  }

  static withSize(size: number): BinaryWriter {
    return new BinaryWriter(new ArrayBuffer(size));
  }

  private checkBounds(bytes: number) {
    if (this.offset + bytes > this.buffer.byteLength) {
      throw new Error(`Buffer overflow at offset ${this.offset} for ${bytes} bytes.`);
    }
  }

  writeUInt8(value: number): this {
    this.checkBounds(1);
    this.view.setUint8(this.offset, value);
    this.offset += 1;
    return this;
  }

  writeUInt16LE(value: number): this {
    this.checkBounds(2);
    this.view.setUint16(this.offset, value, true);
    this.offset += 2;
    return this;
  }

  writeUInt16BE(value: number): this {
    this.checkBounds(2);
    this.view.setUint16(this.offset, value, false);
    this.offset += 2;
    return this;
  }

  writeUInt32LE(value: number): this {
    this.checkBounds(4);
    this.view.setUint32(this.offset, value, true);
    this.offset += 4;
    return this;
  }

  writeUInt32BE(value: number): this {
    this.checkBounds(4);
    this.view.setUint32(this.offset, value, false);
    this.offset += 4;
    return this;
  }

  writeInt8(value: number): this {
    this.checkBounds(1);
    this.view.setInt8(this.offset, value);
    this.offset += 1;
    return this;
  }

  writeInt16LE(value: number): this {
    this.checkBounds(2);
    this.view.setInt16(this.offset, value, true);
    this.offset += 2;
    return this;
  }

  writeInt16BE(value: number): this {
    this.checkBounds(2);
    this.view.setInt16(this.offset, value, false);
    this.offset += 2;
    return this;
  }

  writeInt32LE(value: number): this {
    this.checkBounds(4);
    this.view.setInt32(this.offset, value, true);
    this.offset += 4;
    return this;
  }

  writeInt32BE(value: number): this {
    this.checkBounds(4);
    this.view.setInt32(this.offset, value, false);
    this.offset += 4;
    return this;
  }

  writeFloatLE(value: number): this {
    this.checkBounds(4);
    this.view.setFloat32(this.offset, value, true);
    this.offset += 4;
    return this;
  }

  writeFloatBE(value: number): this {
    this.checkBounds(4);
    this.view.setFloat32(this.offset, value, false);
    this.offset += 4;
    return this;
  }

  writeDoubleLE(value: number): this {
    this.checkBounds(8);
    this.view.setFloat64(this.offset, value, true);
    this.offset += 8;
    return this;
  }

  writeDoubleBE(value: number): this {
    this.checkBounds(8);
    this.view.setFloat64(this.offset, value, false);
    this.offset += 8;
    return this;
  }

  writeString(value: string): this {
    const encoded = new TextEncoder().encode(value);
    this.checkBounds(encoded.length);
    this.uint8.set(encoded, this.offset);
    this.offset += encoded.length;
    return this;
  }

  writeNullTerminatedString(value: string): this {
    this.writeString(value);
    this.writeUInt8(0);
    return this;
  }

  writeFixedString(value: string, length: number, encoding: string = "ascii", padByte: number = 0): this {
    const encoded = new TextEncoder().encode(value);
    const written = Math.min(encoded.length, length);
    this.checkBounds(length);
    this.uint8.set(encoded.subarray(0, written), this.offset);
    if (written < length) {
      this.uint8.fill(padByte, this.offset + written, this.offset + length);
    }
    this.offset += length;
    return this;
  }

  writeZeros(count: number): this {
    this.checkBounds(count);
    this.uint8.fill(0, this.offset, this.offset + count);
    this.offset += count;
    return this;
  }

  writeFill(value: number, count: number): this {
    this.checkBounds(count);
    this.uint8.fill(value, this.offset, this.offset + count);
    this.offset += count;
    return this;
  }

  writeBigUInt64LE(value: bigint): this {
    this.checkBounds(8);
    this.view.setBigUint64(this.offset, value, true);
    this.offset += 8;
    return this;
  }

  writeBigUInt64BE(value: bigint): this {
    this.checkBounds(8);
    this.view.setBigUint64(this.offset, value, false);
    this.offset += 8;
    return this;
  }

  writeBigInt64LE(value: bigint): this {
    this.checkBounds(8);
    this.view.setBigInt64(this.offset, value, true);
    this.offset += 8;
    return this;
  }

  writeBigInt64BE(value: bigint): this {
    this.checkBounds(8);
    this.view.setBigInt64(this.offset, value, false);
    this.offset += 8;
    return this;
  }

  writeBuffer(source: Buffer | ArrayBuffer, sourceStart: number = 0, sourceEnd?: number): this {
    const sourceArray = source instanceof Buffer ? new Uint8Array(source.buffer) : new Uint8Array(source);
    const bytesToCopy = sourceEnd ? sourceEnd - sourceStart : sourceArray.length - sourceStart;
    this.checkBounds(bytesToCopy);
    this.uint8.set(sourceArray.subarray(sourceStart, sourceEnd), this.offset);
    this.offset += bytesToCopy;
    return this;
  }

  getBuffer(): ArrayBuffer {
    return this.buffer;
  }

  getCurrentSlice(): Uint8Array {
    return new Uint8Array(this.buffer, 0, this.offset);
  }

  getOffset(): number {
    return this.offset;
  }

  getRemainingBytes(): number {
    return this.buffer.byteLength - this.offset;
  }

  seek(offset: number): this {
    if (offset < 0 || offset > this.buffer.byteLength) {
      throw new Error(`Seek offset out of bounds: ${offset}`);
    }
    this.offset = offset;
    return this;
  }

  skip(bytes: number): this {
    return this.seek(this.offset + bytes);
  }

  rewind(bytes?: number): this {
    return this.seek(bytes === undefined ? 0 : this.offset - bytes);
  }

  alignTo(alignment: number): this {
    const remainder = this.offset % alignment;
    if (remainder !== 0) {
      this.writeZeros(alignment - remainder);
    }
    return this;
  }

  isAligned(alignment: number): boolean {
    return this.offset % alignment === 0;
  }

  mark(): number {
    return this.offset;
  }

  reset(markedOffset: number): this {
    return this.seek(markedOffset);
  }

  at(offset: number, callback: (writer: BinaryWriter) => void): this {
    const saved = this.offset;
    this.seek(offset);
    callback(this);
    this.seek(saved);
    return this;
  }
}
