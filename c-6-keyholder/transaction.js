const {createHash} = require('crypto');
import { Buffer } from 'buffer';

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
    // YOUR CODE HERE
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
  }
