import assert from 'assert';
import { bech32 } from 'bech32';

class Output {
  constructor() {
    this.value = 0;
    this.witness_version = 0; 
    this.witness_data = Buffer.alloc(0); 
  }
  static from_script(addr, value) {
    assert(Number.isInteger(value) && value >= 0); 
    const self = new this();
    self.value = value;

    // Extracting the human readable part (hrp) from the address 
    const pos = addr.indexOf('1');
    if (pos === -1) throw new Error('Failed to decode address at pos step'); 
    const hrp = addr.slice(0, pos).toLowerCase();
    const decoded = bech32.decode(hrp, addr);
    if(!decoded) throw new Error('Failed to decode address at decode step');
    self.witness_version = decoded.version; 
    // Convert the program array (numbers) to a Buffer 
    self.witness_data = Buffer.from(decoded.program);
    return self;
  }
  serialize() {
   // Total witness  program length = version(1) + data.length(1) + data 
   const totalScriptLen = 1 + 1 + this.witness_data.length; 
   // Create buffer with correct total size 
   const buffer = Buffer.alloc(8 + 1 + 1 + 1 + this.witness_data.length); 
   // Write 8-byte value (little-endian) - use BigInt for safety 
   buffer.writeBigUInt64LE(BigInt(this.value), 0); 
   // Write total witness program length (varint) 
   buffer.writeUInt8(totalScriptLen, 8); 
   // Write witness version (1 byte) 
   buffer.writeUInt8(this.witness_version, 9); 
   // Write witness data length (1 byte) 
   buffer.writeUInt8(this.witness_data.length, 10); 
   // Write witness data length (1 byte) 
   this.witness_data.copy(buffer, 11); 
   return buffer; 
  }
}   