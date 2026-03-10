const assert = require('assert');
const bech32 = require('@savingsatoshi/bech32js');
const secp256k1 = require('@savingsatoshi/secp256k1js');
const {randomBytes} = require('crypto');
const {createHash} = require('crypto');
// UTXO from the "The unspent UTXO" lesson (mining pool payout)
const txid = '8a081631c920636ed71f9de5ca24cb9da316c2653f4dc87c9a1616451c53748e';
const vout = 1;
const value = 161000000;

// From chapter 4 (we will reuse address for change)
const priv = 0x93485bbe0f0b2810937fc90e8145b2352b233fbd3dd7167525401dd30738503en;
const compressed_pub = Buffer.from('038cd0455a2719bf72dc1414ef8f1675cd09dfd24442cb32ae6e8c8bbf18aaf5af', 'hex');
const pubkey_hash = 'b234aee5ee74d7615c075b4fe81fd8ace54137f2';
const addr = 'bc1qkg62ae0wwntkzhq8td87s87c4nj5zdlj2ga8j7';

// Explained in the "Build the transaction digest" lesson
const scriptcode = '1976a914' + pubkey_hash + '88ac';

class Outpoint {
  constructor(txid, index) {
    assert(Buffer.isBuffer(txid));
    assert(txid.length === 32);
    assert(Number.isInteger(index));
    this.txid = txid;
    this.index = index;
  }

  serialize() {
    const buf = Buffer.alloc(36);
    this.txid.copy(buf, 0);
    buf.writeUInt32LE(this.index, 32);
    return buf;
  }
}

class Input {
  constructor() {
    this.outpoint = null;
    this.script = Buffer.alloc(0);
    this.sequence = 0xffffffff;
    this.value = 0;
    this.scriptcode = Buffer.alloc(0);
  }

  static from_output(txid, vout, value, scriptcode) {
    const self = new this();
    self.outpoint = new Outpoint(Buffer.from(txid.replace('0x', ''),  'hex').reverse(), vout);
    self.value = value;
    self.scriptcode = Buffer.from(scriptcode.replace('0x', ''), 'hex');
    return self;
  }

  serialize() {
    const buf = Buffer.alloc(32 + 4 + 1 + 4);
    this.outpoint.serialize().copy(buf, 0);
    buf.writeUInt8(this.script.length, 36);
    buf.writeUInt32LE(this.sequence, 37);
    return buf;
  }
}
// Use the bech32 library to find the version and data components from the address
// See the library source code for the exact definition
// https://github.com/saving-satoshi/bech32js/blob/main/bech32.js

class Output {
  constructor() {
    this.value = 0;
    this.witness_version = 0;
    this.witness_data = Buffer.alloc(0);
  }

  static from_options(addr, value) {
    assert(Number.isInteger(value));
    const self = new this();


    self.value = value;

    // Extracting the human readable part (hrp) from the address 
    const pos = addr.indexOf('1');
    if (pos === -1) throw new Error('Failed to decode address at pos step'); 
    const hrp = addr.slice(0, pos).toLowerCase();  
    const decoded = bech32.decode(hrp, addr);
    if (!decoded) throw new Error('Failed to decode address at decode bech step');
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


class Witness {
  constructor() {
    this.items = [];
  }

  push_item(data) {
    this.items.push(data);
  }

  serialize() {
    let buf = Buffer.from([this.items.length]);
    for (const item of this.items)
      buf = Buffer.concat([buf, Buffer.from([item.length]), item]);
    return buf;
  }
}

class Transaction {
  constructor() {
    this.version = 2;
    this.flags = Buffer.from('0001', 'hex');
    this.inputs = [];
    this.outputs = [];
    this.witnesses = [];
    this.locktime = 0;
  }

  digest(input_index) {



    const dsha256 = (data) => {
      return createHash('sha256').update(createHash('sha256').update(data).digest()).digest();
    };

    // Start with an empty 4-byte Buffer
    let buf = Buffer.alloc(4);
    // Write the transaction version in little endian
    buf.writeUInt32LE(this.version, 0);

    // Create a temporary Buffer and write the serialized outpoints of every input
    let outpoints = Buffer.alloc(this.inputs.length * 36);
    for (let i = 0; i < this.inputs.length; i++)
      this.inputs[i].outpoint.serialize().copy(outpoints, i * 36);
    // double-SHA256 the serialized outpoints and append that to the main Buffer
    buf = Buffer.concat([buf, dsha256(outpoints)]);

    // Create a temporary Buffer and write the sequences of every input in little endian
    const sequences = Buffer.alloc(4 * this.inputs.length);
    for (let i = 0; i < this.inputs.length; i++)
      sequences.writeUInt32LE(this.inputs[i].sequence, i * 4);
    // double-SHA256 the serialized sequences and append that to the main Buffer
    buf = Buffer.concat([buf, dsha256(sequences)]);

    // Serialize the outpoint of the one input we are going to sign and append it to the main Buffer
    buf = Buffer.concat([buf, this.inputs[input_index].outpoint.serialize()]);
    // Serialize the scriptcode of the one input we are going to sign and append it to the main Buffer
    buf = Buffer.concat([buf, this.inputs[input_index].scriptcode]);

    // Append the value of the input we are going to spend in little endian to the main Buffer
    const val_and_seq = Buffer.alloc(12);
    val_and_seq.writeBigInt64LE(BigInt(this.inputs[input_index].value), 0);
    // Append the sequence of the input we are going to spend in little endian to the main Buffer
    val_and_seq.writeUInt32LE(this.inputs[input_index].sequence, 8);
    buf = Buffer.concat([buf, val_and_seq]);

    // Create a temporary Buffer and write all the serialized outputs of this transaction
    let outputs = Buffer.alloc(0);
    for (const output of this.outputs)
      outputs = Buffer.concat([outputs, output.serialize()]);
    // double-SHA256 the serialized outputs and append that to the main Buffer
    buf = Buffer.concat([buf, dsha256(outputs)]);

    // Append the transaction locktime in little endian to the main Buffer
    const locktime_and_sighash = Buffer.alloc(8);
    locktime_and_sighash.writeUInt32LE(this.locktime, 0);
    // Append the sighash flags in little endian to the main Buffer
    locktime_and_sighash.writeUInt32LE(1, 4);
    buf = Buffer.concat([buf, locktime_and_sighash]);

    // Finally, return the double-SHA256 of the entire main Buffer
    return dsha256(buf);
  }



  compute_input_signature(index, key) {
    assert(typeof key === 'bigint');
    assert(Number.isInteger(index));
    // Helper function:
    // Find modular multiplicative inverse using Extended Euclidean Algorithm
    function invert(value, modulus = secp256k1.ORDER) {
      let x0 = 0n;
      let x1 = 1n;
      let a = value;
      let m = modulus;

      while (a > 1n) {
        const q = a / m;
        let t = m;
        m = a % m;
        a = t;
        t = x0;
        x0 = x1 - q * x0;
        x1 = t;
      }

      if (x1 < 0n)
        x1 += modulus;
        return x1;
    }
    // The math:
    //   k = random integer in [1, n-1]
    //   R = G * k
    //   r = x(R) mod n
    //   s = (r * a + m) / k mod n
    //   Extra Bitcoin rule from BIP 146:
    //     if s > n / 2 then s = n - s
    //   return (r, s)
    // Hints:
    //   n = the order of the curve secp256k1.ORDER
    //   a = the private key
    //   m = the message value returned by digest()
    //   x(R) = the x-coordinate of the point R
    //   Use the invert() function above to turn division into multiplication!


     const k = BigInt(`0x${randomBytes(32).toString('hex')}`);
    // Extremeley unlikely to fail, this is lazy but ok
    assert(k < secp256k1.ORDER);
    const k_inverted = invert(k);
    const R = secp256k1.G.mul(k);
    const r = R.x.val % secp256k1.ORDER;
    const msg = this.digest(index);
    let s = ((r * key) + BigInt(`0x${msg.toString('hex')}`)) * k_inverted % secp256k1.ORDER;

    if (s > (secp256k1.ORDER / BigInt(2)))
      s = secp256k1.ORDER - s;

    return [r, s];
  }
  // Now sign the input you just returned!
  sign_input(index, priv, pub, sighash=1) {
    // Represent in DER format. The byte representations of r and s have
    // length rounded up (255 bits becomes 32 bytes and 256 bits becomes 33 bytes).
    // See BIP 66
    // https://github.com/bitcoin/bips/blob/master/bip-0066.mediawiki
    const der_int = (n) => {
      const bit_length = n.toString(2).length;
      const byte_length = parseInt((bit_length + 8) / 8);
      const padded_hex = n.toString(16).padStart(byte_length * 2, '0');
      return Buffer.from(padded_hex, 'hex');
    };
    const encode_der = (r, s) => {
      const rb = der_int(r);
      const sb = der_int(s);
      let buf = Buffer.from([0x30, 4 + rb.length + sb.length, 2, rb.length]);
      buf = Buffer.concat([buf, rb]);
      buf = Buffer.concat([buf, Buffer.from([2, sb.length])]);
      buf = Buffer.concat([buf, sb]);
      return buf;
    };


    const [r, s] = this.compute_input_signature(index, priv);
    const der_sig = encode_der(r, s);
    const wit = new Witness();
    wit.push_item(Buffer.concat([der_sig, Buffer.from([sighash])]));
    wit.push_item(pub);
    this.witnesses.push(wit);
  }

  serialize() {
    // YOUR CODE HERE
     let buf = Buffer.alloc(4);
    buf.writeUInt32LE(this.version, 0);

    buf = Buffer.concat([buf, this.flags]);
    buf = Buffer.concat([buf, Buffer.from([this.inputs.length])]);
    for (const input of this.inputs)
      buf = Buffer.concat([buf, input.serialize()]);
    buf = Buffer.concat([buf, Buffer.from([this.outputs.length])]);
    for (const output of this.outputs)
      buf = Buffer.concat([buf, output.serialize()]);
    for (const witness of this.witnesses)
      buf = Buffer.concat([buf, witness.serialize()]);

    const locktime = Buffer.alloc(4);
    locktime.writeUInt32LE(this.locktime);

    return Buffer.concat([buf, locktime]);
  }
}

const tx = new Transaction();
const in0 = Input.from_output(txid, vout, value, scriptcode);
const out0 = Output.from_options('bc1qgghq08syehkym52ueu9nl5x8gth23vr8hurv9dyfcmhaqk4lrlgs28epwj', 100000000);
// The output below is all the remaining change from this transaction, are you sure you want to send yourself all the change?
const out1 = Output.from_options(addr, 60999000);
tx.inputs.push(in0);
tx.outputs.push(out0);
tx.outputs.push(out1);
tx.sign_input(0, priv, compressed_pub);

console.log(tx.serialize().toString('hex'));