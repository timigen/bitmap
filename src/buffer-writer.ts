import { BinaryDataWriter } from "./writer-interface";

export class BufferWriter implements BinaryDataWriter {
  private buffer: Buffer;
  private offset: number;

  constructor(buffer: Buffer, startOffset: number = 0) {
    const bufferLength = Buffer.isBuffer(buffer)
      ? buffer.length
      : (buffer as any).length;
    if (startOffset < 0 || startOffset > bufferLength) {
      throw new Error(`Invalid start offset: ${startOffset}`);
    }
    this.buffer = buffer;
    this.offset = startOffset;
  }

  // Static factory method for creating with size
  static withSize(size: number): BufferWriter {
    return new BufferWriter(Buffer.alloc(size));
  }

  private checkBounds(bytesToWrite: number): void {
    const bufferLength = Buffer.isBuffer(this.buffer)
      ? this.buffer.length
      : (this.buffer as any).length;
    if (this.offset + bytesToWrite > bufferLength) {
      throw new Error(
        `Buffer overflow: attempting to write ${bytesToWrite} bytes at offset ${this.offset}, buffer size is ${bufferLength}`,
      );
    }
  }

  writeUInt8(value: number): this {
    this.checkBounds(1);
    this.buffer.writeUInt8(value, this.offset);
    this.offset += 1;
    return this;
  }

  writeUInt16LE(value: number): this {
    this.checkBounds(2);
    this.buffer.writeUInt16LE(value, this.offset);
    this.offset += 2;
    return this;
  }

  writeUInt16BE(value: number): this {
    this.checkBounds(2);
    this.buffer.writeUInt16BE(value, this.offset);
    this.offset += 2;
    return this;
  }

  writeUInt32LE(value: number): this {
    this.checkBounds(4);
    this.buffer.writeUInt32LE(value, this.offset);
    this.offset += 4;
    return this;
  }

  writeUInt32BE(value: number): this {
    this.checkBounds(4);
    this.buffer.writeUInt32BE(value, this.offset);
    this.offset += 4;
    return this;
  }

  writeInt8(value: number): this {
    this.checkBounds(1);
    this.buffer.writeInt8(value, this.offset);
    this.offset += 1;
    return this;
  }

  writeInt16LE(value: number): this {
    this.checkBounds(2);
    this.buffer.writeInt16LE(value, this.offset);
    this.offset += 2;
    return this;
  }

  writeInt16BE(value: number): this {
    this.checkBounds(2);
    this.buffer.writeInt16BE(value, this.offset);
    this.offset += 2;
    return this;
  }

  writeInt32LE(value: number): this {
    this.checkBounds(4);
    this.buffer.writeInt32LE(value, this.offset);
    this.offset += 4;
    return this;
  }

  writeInt32BE(value: number): this {
    this.checkBounds(4);
    this.buffer.writeInt32BE(value, this.offset);
    this.offset += 4;
    return this;
  }

  writeFloatLE(value: number): this {
    this.checkBounds(4);
    this.buffer.writeFloatLE(value, this.offset);
    this.offset += 4;
    return this;
  }

  writeFloatBE(value: number): this {
    this.checkBounds(4);
    this.buffer.writeFloatBE(value, this.offset);
    this.offset += 4;
    return this;
  }

  writeDoubleLE(value: number): this {
    this.checkBounds(8);
    this.buffer.writeDoubleLE(value, this.offset);
    this.offset += 8;
    return this;
  }

  writeDoubleBE(value: number): this {
    this.checkBounds(8);
    this.buffer.writeDoubleBE(value, this.offset);
    this.offset += 8;
    return this;
  }

  writeString(value: string, encoding: BufferEncoding = "utf8"): this {
    const bufferLength = Buffer.isBuffer(this.buffer)
      ? this.buffer.length
      : (this.buffer as any).length;
    const maxLength = bufferLength - this.offset;
    const bytesWritten = this.buffer.write(
      value,
      this.offset,
      maxLength,
      encoding,
    );
    this.offset += bytesWritten;
    return this;
  }

  writeNullTerminatedString(
    value: string,
    encoding: BufferEncoding = "utf8",
  ): this {
    this.writeString(value, encoding);
    this.writeUInt8(0); // null terminator
    return this;
  }

  writeFixedString(
    value: string,
    length: number,
    encoding: BufferEncoding = "utf8",
    padByte: number = 0,
  ): this {
    this.checkBounds(length);
    const written = this.buffer.write(value, this.offset, length, encoding);
    // Pad remaining bytes if string is shorter than fixed length
    if (written < length) {
      this.buffer.fill(padByte, this.offset + written, this.offset + length);
    }
    this.offset += length;
    return this;
  }

  writeBuffer(source: Buffer, sourceStart?: number, sourceEnd?: number): this {
    const sourceLength = Buffer.isBuffer(source)
      ? source.length
      : (source as any).length;
    const bytesToCopy = sourceEnd
      ? sourceEnd - (sourceStart || 0)
      : sourceLength - (sourceStart || 0);
    this.checkBounds(bytesToCopy);
    source.copy(this.buffer, this.offset, sourceStart, sourceEnd);
    this.offset += bytesToCopy;
    return this;
  }

  writeZeros(count: number): this {
    this.checkBounds(count);
    this.buffer.fill(0, this.offset, this.offset + count);
    this.offset += count;
    return this;
  }

  writeFill(value: number, count: number): this {
    this.checkBounds(count);
    this.buffer.fill(value, this.offset, this.offset + count);
    this.offset += count;
    return this;
  }

  // Write methods with explicit byte order
  writeBigUInt64LE(value: bigint): this {
    this.checkBounds(8);
    this.buffer.writeBigUInt64LE(value, this.offset);
    this.offset += 8;
    return this;
  }

  writeBigUInt64BE(value: bigint): this {
    this.checkBounds(8);
    this.buffer.writeBigUInt64BE(value, this.offset);
    this.offset += 8;
    return this;
  }

  writeBigInt64LE(value: bigint): this {
    this.checkBounds(8);
    this.buffer.writeBigInt64LE(value, this.offset);
    this.offset += 8;
    return this;
  }

  writeBigInt64BE(value: bigint): this {
    this.checkBounds(8);
    this.buffer.writeBigInt64BE(value, this.offset);
    this.offset += 8;
    return this;
  }

  // Utility methods
  getBuffer(): Buffer {
    return this.buffer;
  }

  getSlice(start?: number, end?: number): Buffer {
    return this.buffer.subarray(start, end);
  }

  getCurrentSlice(): Buffer {
    return this.buffer.subarray(0, this.offset);
  }

  getOffset(): number {
    return this.offset;
  }

  getRemainingBytes(): number {
    const bufferLength = Buffer.isBuffer(this.buffer)
      ? this.buffer.length
      : (this.buffer as any).length;
    return bufferLength - this.offset;
  }

  getSize(): number {
    return Buffer.isBuffer(this.buffer)
      ? this.buffer.length
      : (this.buffer as any).length;
  }

  seek(offset: number): this {
    const bufferLength = Buffer.isBuffer(this.buffer)
      ? this.buffer.length
      : (this.buffer as any).length;
    if (offset < 0 || offset > bufferLength) {
      throw new Error(
        `Seek offset out of bounds: ${offset} (buffer size: ${bufferLength})`,
      );
    }
    this.offset = offset;
    return this;
  }

  skip(bytes: number): this {
    return this.seek(this.offset + bytes);
  }

  rewind(bytes?: number): this {
    if (bytes === undefined) {
      this.offset = 0;
    } else {
      this.seek(this.offset - bytes);
    }
    return this;
  }

  // Alignment helpers
  alignTo(alignment: number): this {
    const remainder = this.offset % alignment;
    if (remainder !== 0) {
      const padding = alignment - remainder;
      this.writeZeros(padding);
    }
    return this;
  }

  isAligned(alignment: number): boolean {
    return this.offset % alignment === 0;
  }

  // State management
  mark(): number {
    return this.offset;
  }

  reset(markedOffset: number): this {
    return this.seek(markedOffset);
  }

  // Convenience method for chaining
  at(offset: number, callback: (writer: BufferWriter) => void): this {
    const savedOffset = this.offset;
    this.seek(offset);
    callback(this);
    this.seek(savedOffset);
    return this;
  }
}
