# Sign and Populate the Witness!

In the last chapter, we wrote some important ECDSA signature verification code. Now, in order to create a valid signature, we are going to take that code and rearrange it a bit.

In this exercise we'll be implementing some of the math behind the ECDSA signing algorithm. For more information on how that works, check out these resources:

- [The Wikipedia page for Elliptic Curve Digital Signature Algorithm](https://en.wikipedia.org/wiki/Elliptic_Curve_Digital_Signature_Algorithm)
- Standards for Efficient Cryptography 1 (SEC 1): Page 44, Section 4.1.3

## Step 1

In the `Transaction` class, there is a method, `compute_input_signature(index, key)` that accepts the index number of an input and a private key (a 32-byte integer, or `BigInt` in JavaScript). Finish this method so it computes the message digest for the chosen input. Use the `digest()` method from our last step, then return an ECDSA signature in the form of two 32-byte integers: `r` and `s`.

## Step 2

For the signing algorithm, the bitcoin protocol requires one more thing. The `s` value needs to be "low", meaning less than the order of the curve divided by 2. Add this check to `compute_input_signature()`.

See [BIP 146](https://github.com/bitcoin/bips/blob/master/bip-0146.mediawiki) to learn more.

## Step 3

Complete the method `sign_input(index, priv, pub, sighash)` so that it calls `compute_input_signature(index, key)`. When handling the return value, `r` and `s` need to be encoded with an algorithm called DER which we have implemented for you.

## Step 4

Bitcoin requires an extra byte appended to the end of the DER-signature. This byte represents the "sighash type". For now we'll always use the byte `0x01` for this, indicating `SIGHASH_ALL`.

## Step 5

The last step is to create a `Witness` object with two stack items: the DER encoded signature blob we just made, and your compressed public key. Push the signature first, followed by the public key.

Append the witness stack object to the transaction object's array of witnesses.