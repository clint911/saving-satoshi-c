# Verify Satoshi's Signature - ECDSA Signature Verification in JavaScript

Learn how Bitcoin signature verification actually works by verifying a real message signed with Satoshi's private key.

## 🎯 What You'll Learn

This project walks you through the complete ECDSA (Elliptic Curve Digital Signature Algorithm) signature verification process:

- ✅ **Modular Arithmetic** - The math behind keeping numbers bounded
- ✅ **Elliptic Curves** - The cryptographic foundation of Bitcoin
- ✅ **Message Encoding** - How Bitcoin signs messages
- ✅ **Signature Decoding** - Converting base64 to cryptographic components
- ✅ **ECDSA Verification** - The algorithm that secures billions in cryptocurrency

By the end, you'll understand how Bitcoin proves ownership without revealing secrets.

## 📁 Project Files

### Core Implementation Files

| File | Purpose | Lesson |
|------|---------|--------|
| **index.js** | Basic ECDSA signature verification | Learn the core algorithm |
| **vanderpole.js** | Encode messages using Bitcoin protocol | Understand message hashing |
| **vpole2.js** | Decode base64 signatures | Work with binary data |
| **v2.js** | Complete verification workflow | Tie it all together |

### Learning Resources

| File | Purpose |
|------|---------|
| **EXPLANATION.md** | Deep dive into concepts with analogies |
| **README.md** | This file - getting started guide |

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)
- Basic JavaScript knowledge
- Curiosity about cryptography!

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd verify-s-sig

# Install dependencies
npm install
```

### Run the Verification

```bash
# The main event - verify if Vanderpoole was lying!
node v2.js
```

**Output:**
```
=== VANDERPOOLE VERIFICATION ===
Message: I am Vanderpoole and I have control of the private key Satoshi
used to sign the first-ever Bitcoin transaction confirmed in block #170.
This message is signed with the same private key.

Signature components:
  r: 63239744615459417534795088953002824328865520877888079618399827727977035042153n
  s: 28508663025799969786676261677335521233963265910413171955666154169583931328457n

...

=== VERIFICATION RESULT ===
Signature is valid: false

❌ VANDERPOOLE IS A LIAR!
The signature does not match Satoshi's public key.
```

## 📚 Learning Path

Start here and work through the files in order:

### 1. **Start with EXPLANATION.md**
   Read this first to understand the concepts. It explains:
   - Modular arithmetic (clock analogy)
   - Elliptic curves (what they are and why they matter)
   - The ECDSA algorithm (step-by-step)
   - Why this all works mathematically

### 2. **Run index.js**
   ```bash
   node index.js
   ```
   See the ECDSA verification algorithm in action with Satoshi's actual 2010 signature.
   
   **What it does:**
   - Verifies Satoshi's signature from the first Bitcoin transaction
   - Shows the core algorithm that powers Bitcoin

### 3. **Run vanderpole.js**
   ```bash
   node vanderpole.js
   ```
   Learn how messages are encoded and hashed using Bitcoin's protocol.
   
   **What it does:**
   - Takes Vanderpoole's message
   - Encodes it with the Bitcoin message signing prefix
   - Double-hashes it with SHA-256
   - Returns the message digest ready for verification

### 4. **Run vpole2.js**
   ```bash
   node vpole2.js
   ```
   Understand signature decoding from base64.
   
   **What it does:**
   - Takes Vanderpoole's base64-encoded signature
   - Decodes it to raw bytes
   - Extracts the r and s components
   - Converts them to BigInt for cryptographic operations

### 5. **Run v2.js**
   ```bash
   node v2.js
   ```
   The finale - put it all together and verify the signature!
   
   **What it does:**
   - Combines all previous steps
   - Encodes the message
   - Decodes the signature
   - Loads Satoshi's public key
   - Runs ECDSA verification
   - Proves whether Vanderpoole is telling the truth

## 🔍 Deep Dive: How Each File Works

### index.js - The Core Algorithm

This file implements the ECDSA verification algorithm:

```javascript
// The verification formula:
// u1 = m / s mod n
// u2 = r / s mod n
// R = G * u1 + A * u2
// return r == x(R) mod n
```

**Key Functions:**
- `invert()` - Finds modular multiplicative inverse
- `verify()` - The main ECDSA verification algorithm

### vanderpole.js - Message Encoding

Bitcoin uses a specific protocol for signing messages:

```javascript
// Format: [prefix_length][prefix][message_length][message]
// Bitcoin Signed Message:\n + Vanderpoole's text
// Then: SHA-256(SHA-256(encoded_message))
```

**Why double hash?**
- Extra security against attacks
- Consistency with Bitcoin protocol
- Reduces collision risk

### vpole2.js - Signature Decoding

Takes a base64 signature and extracts components:

```javascript
// Base64 signature (65 bytes) →
// [1 byte recovery flag] [32 bytes: r] [32 bytes: s] →
// BigInt r and BigInt s
```

**The recovery flag:**
- First byte tells you which of 4 possible public keys was used
- Allows verification without explicitly providing the public key
- Used in Bitcoin message signing standard

### v2.js - Complete Workflow

Ties everything together:

1. Decode Vanderpoole's signature
2. Encode Vanderpoole's message
3. Load Satoshi's public key
4. Run the verification algorithm
5. Print the result

**The Verdict:**
```
❌ VANDERPOOLE IS A LIAR
The signature does not match Satoshi's public key.
```

## 🧮 The Math (Simplified)

### ECDSA Verification Recipe

1. **Check signature format** - Is r and s in valid range?
2. **Calculate scalars** - u1 = msg/s, u2 = r/s (using modular inverse)
3. **Point multiplication** - R = G×u1 + PublicKey×u2 (elliptic curve math)
4. **Extract x-coordinate** - Get R.x from the resulting point
5. **Compare values** - Does R.x equal the signature's r?
6. **Return result** - True if match, False if no match

**Why it works:**
This algorithm only returns True if:
- The signature was created with the private key matching the public key
- The message hasn't been changed

Any other combination will fail the verification.

## 🔐 Real-World Context

This is not academic. This is how Bitcoin actually works:

- **Every transaction** is protected by ECDSA signatures
- **Every Bitcoin node** verifies signatures using this algorithm
- **$Billions** are secured by this math every single day
- **Governments** use similar algorithms for national security

When you run this code, you're running the same math that has secured cryptocurrency since 2009.

## 📖 Learning Resources

### Within This Project
- **EXPLANATION.md** - Comprehensive guide with analogies and step-by-step explanations

### External Resources

**Bitcoin & Cryptography:**
- [Bitcoin Whitepaper](https://bitcoin.org/bitcoin.pdf) - The original paper by Satoshi
- [Bitcoin Message Signing Standard](https://github.com/bitcoinjs/bitcoinjs-message) - How Bitcoin signs messages
- [secp256k1](https://en.wikipedia.org/wiki/Elliptic_Curve_Digital_Signature_Algorithm) - The curve Bitcoin uses

**Cryptography Basics:**
- [Khan Academy - Modular Arithmetic](https://www.khanacademy.org/computing/computer-science/cryptography)
- [3Blue1Brown - Elliptic Curves](https://www.youtube.com/watch?v=NF1pwjL9-DE)

**JavaScript Libraries Used:**
- [secp256k1js](https://github.com/saving-satoshi/secp256k1js) - Bitcoin's elliptic curve implementation
- [Node.js Crypto](https://nodejs.org/api/crypto.html) - Hash functions

## 🛠 Dependencies

```json
{
  "@savingsatoshi/secp256k1js": "^1.0.0",
  "crypto": "built-in"
}
```

- **secp256k1js** - The elliptic curve Bitcoin uses
- **crypto** - Node.js built-in module for hashing

## ❓ FAQ

### Q: Is this real Bitcoin crypto?
**A:** Yes! This uses the exact same elliptic curve (secp256k1) and algorithms that Bitcoin uses. The crypto is real.

### Q: Can I use this code in production?
**A:** No. This is an educational project. For production cryptography, use audited libraries like [bitcoinjs-lib](https://github.com/bitcoinjs/bitcoinjs-lib).

### Q: What if I change the message?
**A:** The verification will fail. Change even one character, and the message digest changes completely. The signature won't match.

### Q: Can I forge a signature?
**A:** Not without knowing the private key. That's mathematically impossible with ECDSA. It's a one-way function.

### Q: Why is Vanderpoole lying?
**A:** His signature doesn't match Satoshi's public key. The math proves it. There's no way around it - if the signature was real, the verification would return True. It returns False.

## 🧪 Experimenting

### Try This:

**Test 1: Change the message**
Edit `v2.js` and modify the `text` variable:
```javascript
let text = "Different message here"
```
Run `node v2.js` - the signature will fail verification.

**Test 2: Change the signature**
Edit `v2.js` and modify one character in `vpSig`:
```javascript
vpSig = "H4vQbVD0pLK7pkzPto8BHourzsBrHMB3Qf5oYVmr741pPwdU2m6FaZZmxh4ScHxFoDelFC9qG0PnAUl5qMFth8x="
//                                                                                                 ^ changed
```
Run `node v2.js` - the signature will fail verification.

**Test 3: Change the public key**
Edit `v2.js` and modify `publicKeyX` or `publicKeyY`:
```javascript
const publicKeyX = "0x1111111111111111111111111111111111111111111111111111111111111111"
```
Run `node v2.js` - the signature will fail verification.

**Conclusion:** The verification is strict. Everything must match perfectly.

## 📝 Comments in Code

All source files include detailed comments explaining:
- What each step does
- Why we do it
- How it relates to ECDSA theory

Read the comments! They're part of the learning experience.

## 🤝 Contributing

This project is meant for learning. If you have improvements:

1. **Found an error?** Open an issue
2. **Have an explanation improvement?** Submit a pull request
3. **Want to add more examples?** Contribute!
4. **Have teaching suggestions?** Let's discuss!

## 📄 License

MIT - Feel free to use this for learning and teaching.

## 🎓 Acknowledgments

- **Satoshi Nakamoto** - For creating Bitcoin and pioneering practical elliptic curve cryptography
- **The Bitcoin Community** - For maintaining and improving ECDSA implementations
- **Saving Satoshi** - For the educational framework and secp256k1js library

## 🚀 What's Next?

After understanding this project, explore:

- **Bitcoin transactions** - See signatures in action
- **Digital signatures in other fields** - Government, certificates, etc.
- **Post-quantum cryptography** - The future of encryption
- **Zero-knowledge proofs** - Advanced cryptographic concepts
- **Smart contracts** - Cryptography in action on blockchains

## 💡 Key Takeaway

**Trust is nice, but math is better.**

Vanderpoole didn't convince us with words. We didn't argue or trust authority. We ran the math and the math said: "This signature is fake."

In Bitcoin, this same math ensures that billions in value stay secure every single day.

Welcome to the future of trust. 🔐

---

**Questions?** Read EXPLANATION.md or run the code and follow the comments!

**Ready to learn?** Start with `node index.js` and follow the learning path above.

**Want to understand the theory?** Read EXPLANATION.md first before running the code.

Happy learning! 🚀
