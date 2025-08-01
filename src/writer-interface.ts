export interface BinaryDataWriter {
  // Core functionality
  getBuffer(): Buffer | ArrayBuffer;
  getRemainingBytes(): number;
  
  // Note: Implementing classes should provide a static withSize(size: number) factory method
  
  // Primitive writes
  writeUInt8(value: number): this;
  writeInt8(value: number): this;
  writeUInt16LE(value: number): this;
  writeUInt16BE(value: number): this;
  writeInt16LE(value: number): this;
  writeInt16BE(value: number): this;
  writeUInt32LE(value: number): this;
  writeUInt32BE(value: number): this;
  writeInt32LE(value: number): this;
  writeInt32BE(value: number): this;
  writeFloatLE(value: number): this;
  writeFloatBE(value: number): this;
  writeDoubleLE(value: number): this;
  writeDoubleBE(value: number): this;

  // BigInt support
  writeBigUInt64LE(value: bigint): this;
  writeBigUInt64BE(value: bigint): this;
  writeBigInt64LE(value: bigint): this;
  writeBigInt64BE(value: bigint): this;

  // String operations
  writeString(value: string, encoding?: string): this;
  writeNullTerminatedString(value: string, encoding?: string): this;
  writeFixedString(value: string, length: number, encoding?: string, padByte?: number): this;

  // Buffer operations
  writeBuffer(source: Buffer | ArrayBuffer, sourceStart?: number, sourceEnd?: number): this;
  writeZeros(count: number): this;
  writeFill(value: number, count: number): this;

  // Alignment
  alignTo(alignment: number): this;
} 