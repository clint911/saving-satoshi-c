const { Hash } = require('crypto');
// Provided by Vanderpoole
let text = "I am Vanderpoole and I have control of the private key Satoshi\n"
text += "used to sign the first-ever Bitcoin transaction confirmed in block #170.\n"
text += "This message is signed with the same private key."

function encode_message(text){
// Given an ascii-encoded text message, serialize a byte array
// with the Bitcoin protocol prefix string followed by the text
// and both components preceded by a length byte.
// Returns a 32-byte hex value.
  const prefix = Buffer.from('Bitcoin Signed Message:\n', 'ascii');
  const messageBuffer = Buffer.from(text, 'utf8');
  
  // Create the serialized format: [prefix_length][prefix][message_length][message]
  // For lengths <= 253, the length is just a single byte
  const prefixLength = Buffer.from([prefix.length]);
  const messageLength = Buffer.from([messageBuffer.length]);
  
  // Concatenate all parts
  const fullMessage = Buffer.concat([
    prefixLength,
    prefix,
    messageLength,
    messageBuffer
  ]);
  
  // Double SHA-256 hash
  const crypto = require('crypto');
  const firstHash = crypto.createHash('sha256').update(fullMessage).digest();
  const secondHash = crypto.createHash('sha256').update(firstHash).digest();
  
  // Convert to hex string (which is already 32 bytes = 256 bits)
  return secondHash.toString('hex');
}

// Test the function
console.log("Encoded message hash:", encode_message(text));
