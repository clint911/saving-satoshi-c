const secp256k1 = require('@savingsatoshi/secp256k1js');
const {randomBytes} = require('crypto');
const {createHash} = require('crypto');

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

// YOUR CODE HERE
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
    // YOUR CODE HERE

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
    // YOUR CODE HERE
  }
}