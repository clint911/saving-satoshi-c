const secp256k1 = require('@savingsatoshi/secp256k1js')
// View the library source code
// https://github.com/saving-satoshi/secp256k1js/blob/main/secp256k1.js

const GE = secp256k1.GE
const FE = secp256k1.FE
const ORDER = secp256k1.ORDER
// Message digest from step 5:
const msg = 0x7a05c6145f10101e9d6325494245adf1297d80f8f38d4d576d57cdba220bcb19n;

// Signature values from step 6:
const sig_r = 0x4e45e16932b8af514961a1d3a1a25fdf3f4f7732e9d624c6c61548ab5fb8cd41n;
const sig_s = 0x181522ec8eca07de4860a4acdd12909d831cc56cbbac4622082221a8768d1d09n;

// Public key values from step 7:
const pubkey_x = 0x11db93e1dcdb8a016b49840f8c53bc1eb68a382e97b1482ecad7b148a6909a5cn;
const pubkey_y = 0xb2e0eaddfb84ccf9744464f82e160bfa9b8b64f9d4c03f999b8643f656b412a3n;

function verify(sig_r, sig_s, pubkey_x, pubkey_y, msg) {
  // Verify an ECDSA signature given a public key and a message.
  // All input values will be 32-byte integers.

  // Start by creating a curve point representation of the public key
  const key = new GE(new FE(pubkey_x), new FE(pubkey_y));

  // Next, check the range limits of the signature values
  if (sig_r === 0n || sig_r >= ORDER) {
  	console.log("invalid r value");
  	return false;
  }
  if (sig_s === 0n || sig_s >= ORDER) {
  	console.log("invalid s value");
  	return false;
  }

  // Helper function:
  // Find modular multiplicative inverse using Extended Euclidean Algorithm
  function invert(value, modulus = ORDER) {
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

  // Implement ECDSA and return a boolean
  // The Math:
  //   u1 = m / s mod n
  //   u2 = r / s mod n
  //   R = G * u1 + A * u2
  //   r == x(R) mod n
  // Hints:
  //   n = the order of the curve secp256k1.ORDER
  //   s, r = sig_s and sig_r, the two components of an ECDSA signature
  //   m = msg, the message to sign
  //   A = key, a key point constructed from pubkey_x and pubkey_y
  //   Use the invert() function above turn division into multiplication!
  
  // Step 1: Calculate s_inv = s^(-1) mod n
  const s_inv = invert(sig_s, ORDER);
  
  // Step 2: Calculate u1 = m * s_inv mod n
  const u1 = (msg * s_inv) % ORDER; // message  dependent scalar 
  
  // Step 3: Calculate u2 = r * s_inv mod n
  const u2 = (sig_r * s_inv) % ORDER; // Signature dependent scalar 
  
  // Step 4: Calculate R = G * u1 + A * u2
  // G is the generator point from secp256k1
  const G = secp256k1.G;
  const point1 = G.mul(u1);     // G * u1
  const point2 = key.mul(u2);   // A * u2
  const R = point1.add(point2); // G * u1 + A * u2 : elliptic curve point addition
  
  // Step 5: Verify that r == x(R) mod n
  const r_calculated = R.x.val;
  
  // Return true if the signature is valid
  return r_calculated === sig_r;
}

// Test Satoshi's signature
const result = verify(sig_r, sig_s, pubkey_x, pubkey_y, msg);
console.log("Signature verification result:", result);
