// Vanderpoole's signature
const vpSig = "H4vQbVD0pLK7pkzPto8BHourzsBrHMB3Qf5oYVmr741pPwdU2m6FaZZmxh4ScHxFoDelFC9qG0PnAUl5qMFth8k="

function decode_sig(vpSig) {
  // Decode a base64-encoded signature string into its ECDSA signature elements r and s, returned as an array of integers.
  // Remember to throw away the first byte of metadata from the signature string!
  
  // Step 1: Decode base64 to a Buffer
  const sigBuffer = Buffer.from(vpSig, 'base64');
  
  // Step 2: Skip the first byte (recovery flag/metadata)
  // The structure is: [1 byte recovery][32 bytes r][32 bytes s]
  const r_bytes = sigBuffer.slice(1, 33);    // bytes 1-32
  const s_bytes = sigBuffer.slice(33, 65);   // bytes 33-64
  
  // Step 3: Convert each 32-byte chunk to BigInt
  // Interpret them as big-endian unsigned integers
  const r = BigInt('0x' + r_bytes.toString('hex'));
  const s = BigInt('0x' + s_bytes.toString('hex'));
  
  // Step 4: Return as array [r, s]
  return [r, s];
}

// Test the function
const [r, s] = decode_sig(vpSig);
console.log("Decoded signature:");
console.log("r:", r);
console.log("s:", s);
