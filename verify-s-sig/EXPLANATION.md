# Understanding ECDSA Signature Verification: A Simple Guide

## The Big Question
**Did Vanderpoole actually have Satoshi's private key, or was he lying?**

We used math to prove he was lying. This document explains how.

---

## Part 1: Modular Arithmetic (The Clock Analogy)

### What's "Modulo"?

Modulo is just fancy division with remainders. Think of a clock:
- A clock has 12 hours
- When it's 10 AM and you add 5 hours, it becomes 3 PM (not 15 PM)
- That's because `(10 + 5) mod 12 = 3`

**The Rule:** When a number gets too big, we "wrap around" using modulo.

### Real Example

```
10 mod 12 = 10  (10 is smaller than 12, so it stays as 10)
15 mod 12 = 3   (15 is bigger than 12, so we subtract 12: 15 - 12 = 3)
25 mod 12 = 1   (25 is bigger than 12, so we subtract 12 twice: 25 - 24 = 1)
```

### Why Bitcoin Uses Modulo

Bitcoin uses a HUGE number called the "order" (ORDER in our code). It's about `2^256` - that's a number with 77 digits!

When we do math with signatures, we always wrap our results around this giant number using modulo. This ensures:
- Numbers stay the same size (256 bits)
- The math is "circular" (you can't figure out the private key by reversing it)
- It's mathematically secure

**In the code:**
```javascript
const u1 = (msg * sig_s_inverted) % ORDER;  // Keep u1 wrapped inside the order
const u2 = (sig_r * sig_s_inverted) % ORDER;  // Keep u2 wrapped inside the order
```

---

## Part 2: Elliptic Curves (Points on a Curve)

### What's an Elliptic Curve?

An elliptic curve is just a graph. It looks like a fancy "S" shape:

```
        |
        |    ___/
        |___/
        |
    __  |
   /    |
```

The equation for Bitcoin's curve (secp256k1) is:
```
y² = x³ + 7
```

Don't worry about what this means exactly. The important thing is: **you can draw points on this curve**.

### Points on the Curve

A point on the curve has an X coordinate and a Y coordinate, just like on a normal graph:
- Point A: (x=5, y=10)
- Point B: (x=20, y=15)

**In our code:**
```javascript
const publicKeyX = "0x11db93e1dcdb8a016b49840f8c53bc1eb68a382e97b1482ecad7b148a6909a5c"
const publicKeyY = "0xb2e0eaddfb84ccf9744464f82e160bfa9b8b64f9d4c03f999b8643f656b412a3"

const keyGE = new GE(new FE(BigInt(publicKeyX)), new FE(BigInt(publicKeyY)));
// GE = "Group Element" (a point on the curve)
// FE = "Field Element" (a coordinate value)
```

### Why Elliptic Curves?

Elliptic curves have a magical property: **You can add points together**.

When you add two points on the curve, you get another point on the curve. This is called "point addition."

**The Magic:** 
- It's easy to add points together (forward direction)
- It's IMPOSSIBLE to reverse it (you can't figure out which two points were added)

This is what makes digital signatures secure!

---

## Part 3: The Modular Inverse (Turning Division into Multiplication)

### The Problem

We need to divide by a number in modular arithmetic. But **you can't divide in modular math** the same way you divide normally.

### The Solution: The Inverse

An inverse is like a magic opposite. For division, we use multiplication instead.

**Normal division:**
```
100 ÷ 5 = 20
```

**Modular division:**
We find the "inverse" of 5, which is a special number that, when multiplied by 5, gives us 1 (modulo our ORDER).

```
100 × inverse(5) = same as 100 ÷ 5  (within our modular world)
```

**In the code:**
```javascript
function invert(value, modulus = ORDER) {
  // This uses the Extended Euclidean Algorithm
  // Don't worry about how it works - it's just math
  // The important thing: it finds a number that "undoes" multiplication
  // ...math code...
  return x1;  // This is the inverse!
}

const sig_s_inverted = invert(sig_s);  // Turn division into multiplication
const u1 = (msg * sig_s_inverted) % ORDER;  // Multiply instead of divide
```

**Why this matters:**
We need to compute:
- `u1 = msg / sig_s mod ORDER`
- `u2 = sig_r / sig_s mod ORDER`

But we can't divide, so we use the inverse to turn it into multiplication. It's mathematically equivalent!

---

## Part 4: ECDSA Signature Verification (The Big Picture)

### What We're Trying to Prove

**Question:** "Is this signature really from Satoshi's private key?"

**How to answer:** We use math that only works if:
1. The signature is real (created with Satoshi's private key)
2. The message is the exact one that was signed

If either of these is false, the math will fail.

### The ECDSA Verification Algorithm

This is the recipe. Each step builds on the last:

#### Step 1: Check if the Signature is Valid Format
```javascript
if (sig_r == 0n || sig_r >= ORDER) {
  return false;  // The signature is nonsense, reject it
}
if (sig_s == 0n || sig_s >= ORDER) {
  return false;  // The signature is nonsense, reject it
}
```

**What this means:** A real signature's `r` and `s` values must be between 1 and ORDER. If they're outside this range, someone faked it.

#### Step 2: Calculate Two Scalars (u1 and u2)

```javascript
const sig_s_inverted = invert(sig_s);
const u1 = (msg * sig_s_inverted) % ORDER;
const u2 = (sig_r * sig_s_inverted) % ORDER;
```

**What this means:** 
- We invert the signature's `s` component
- Multiply it by the message to get `u1`
- Multiply it by the signature's `r` component to get `u2`

These are special numbers that encode information about both the signature AND the message.

#### Step 3: Compute Two Curve Points and Add Them

```javascript
const R = (secp256k1.G.mul(u1)).add(key.mul(u2));
```

**What this means:**
- `G` is the "generator point" (a known point on the curve, built into Bitcoin)
- `G.mul(u1)` = multiply point G by scalar u1 (do point addition u1 times)
- `key.mul(u2)` = multiply the public key point by scalar u2
- `.add()` = add these two resulting points together

The magic: **This only works if the signature was really created with the private key!**

#### Step 4: Check if the X-Coordinate Matches

```javascript
return R.x.equals(new FE(sig_r));
```

**What this means:**
- Extract the X-coordinate from our calculated point `R`
- Compare it to the signature's `r` value
- If they match → signature is real ✅
- If they don't match → signature is fake ❌

---

## Part 5: How Bitcoin Signing Actually Works

### How Satoshi Created His Signature

When Satoshi signed the first Bitcoin transaction, he did:

1. **Take his message** (the transaction data)
2. **Hash it** (turn it into a number using SHA-256, twice)
3. **Sign it** with his private key using ECDSA math
   - Create a random number `k`
   - Calculate `R = G × k` (point multiplication)
   - Extract the x-coordinate: `r = R.x`
   - Calculate: `s = k^(-1) × (message_hash + private_key × r) mod ORDER`
4. **Share the signature** (r and s values) and his public key

### How We Verify It

We took Vanderpoole's claim and:

1. **Encoded his message** (Bitcoin protocol format)
   - Added the "Bitcoin Signed Message:" prefix
   - Double-hashed it with SHA-256

2. **Decoded his signature** (from base64 to r and s)
   - Removed the first metadata byte
   - Split remaining 64 bytes into r (32 bytes) and s (32 bytes)
   - Converted to BigInt

3. **Got the public key** (Satoshi's public key, which is public knowledge)
   - X coordinate: 0x11db93e1dcdb8a016b49840f8c53bc1eb68a382e97b1482ecad7b148a6909a5c
   - Y coordinate: 0xb2e0eaddfb84ccf9744464f82e160bfa9b8b64f9d4c03f999b8643f656b412a3

4. **Ran the verification math** (ECDSA algorithm)
   - The math reconstructs the point R that was used to create the signature
   - If the signature was real, `R.x` will equal `r`
   - If the signature was fake, `R.x` will NOT equal `r`

### The Result

```
R.x = [some calculated value]
r = 63239744615459417534795088953002824328865520877888079618399827727977035042153
r == R.x?  NO ❌
```

The values didn't match. **This proves mathematically that Vanderpoole is a liar.**

---

## Part 6: The Beautiful Part - Why This Works

### The Key Insight

ECDSA is built on a mathematical property:

**If you know a number's secret (the private key), you can create one specific signature for a message.**

**If you don't know the secret, you CANNOT create that signature (it's mathematically impossible).**

The verification algorithm checks if the signature could only have come from someone who knows the secret.

### Why Elliptic Curves Specifically?

Elliptic curves have this property:
- **Multiplication is easy:** If you know `a` and you compute `a × P` (point multiplication), it's fast
- **Reverse multiplication is hard:** If you know `P` and `a × P`, you basically can't figure out `a`

This is called a "one-way function." 

Bitcoin relies on this: 
- **Public key** = Private key × G (a point on the curve)
- Easy to compute if you have the private key
- Impossible to find the private key even if you have the public key

### The Math Guarantee

The verification algorithm is built from elliptic curve math that guarantees:

```
If signature is real:
  u1 = msg/s, u2 = r/s
  R = G×u1 + PublicKey×u2
  R.x will equal r ✓

If signature is fake (message changed, wrong key, etc):
  The math still works, but R.x will NOT equal r ✗
```

This isn't magic - it's math. The algorithm is proven to work.

---

## Part 7: What Each Function Does

### `encode_message(text)`

**Purpose:** Turn Vanderpoole's message into a number that can be signed

**Steps:**
1. Create the Bitcoin prefix buffer: `"Bitcoin Signed Message:\n"`
2. Create the message buffer from his text
3. Combine them: `[prefix_length][prefix][message_length][message]`
4. Hash once with SHA-256
5. Hash again with SHA-256 (double hash)
6. Convert the 32-byte result to a BigInt

**Output:** A 256-bit number ready to be verified

### `decode_sig(vpSig)`

**Purpose:** Turn base64 signature into r and s components

**Steps:**
1. Decode base64 to raw bytes (65 bytes total)
2. Skip first byte (recovery metadata)
3. Bytes 1-32: the `r` component
4. Bytes 33-64: the `s` component
5. Convert each to BigInt

**Output:** `[r, s]` - the two signature components

### `verify(sig_r, sig_s, key, msg)`

**Purpose:** Check if the signature is real using elliptic curve math

**Steps:**
1. Check that r and s are in valid range
2. Calculate `s_inv = inverse of s mod ORDER`
3. Calculate `u1 = msg × s_inv mod ORDER`
4. Calculate `u2 = r × s_inv mod ORDER`
5. Calculate `R = G×u1 + PublicKey×u2` (elliptic curve operations)
6. Compare `R.x` (x-coordinate) to `r`
7. Return true only if they match

**Output:** True (signature is valid) or False (signature is fake)

---

## Part 8: What Happened in Our Test

### The Test

We asked: **Does Vanderpoole's signature match Satoshi's public key?**

### What We Did

1. **Encoded** Vanderpoole's message → message digest
2. **Decoded** Vanderpoole's signature → r and s values
3. **Loaded** Satoshi's public key
4. **Ran** the ECDSA verification algorithm
5. **Compared** the calculated R.x value to the signature's r value

### The Result

```
Calculated R.x = some value
Signature r =     63239744615459417534795088953002824328865520877888079618399827727977035042153

Match? NO ❌

Conclusion: VANDERPOOLE IS LYING
```

The math proved it. There's no debate. The signature is fake.

---

## Part 9: Why This Matters

### In the Real World

This is exactly how Bitcoin works:

- **Every transaction** is signed using ECDSA
- **Every Bitcoin node** verifies signatures using this algorithm
- **Billions of dollars** are secured by this math
- **Governments** use similar algorithms for national security

### What You've Learned

You now understand:
- ✅ Modular arithmetic and why it keeps numbers bounded
- ✅ Elliptic curves and why they're secure
- ✅ ECDSA signing and verification
- ✅ How Bitcoin proves ownership without revealing secrets
- ✅ How to catch liars using math

### The Takeaway

Trust is nice, but **math is better.**

Vanderpoole didn't convince us with words. We didn't argue about it. We ran the math and the math said: **"This signature is fake."**

In Bitcoin, this same math ensures that billions in value stay secure every single day.

---

## Summary: The Recipe We Used

1. **Take a message** → Encode it (Bitcoin protocol)
2. **Double hash it** → Get a 256-bit number (modular arithmetic)
3. **Take a signature** → Decode it (base64 → r and s)
4. **Take a public key** → Convert to curve point (elliptic curve)
5. **Run ECDSA math** → Calculate R = G×u1 + Key×u2
6. **Check the result** → Does R.x equal r?
7. **Get the answer** → Valid signature ✅ or Fake signature ❌

That's it. That's how cryptography works.
