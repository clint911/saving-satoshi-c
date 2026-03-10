# Problem Statement

## Transaction digest

In chapter 5 we learned that to sign a transaction we first need to rearrange and hash its data into a message, which becomes one of the raw inputs to our signing algorithm. Since we are using segregated witness now, we also need to implement the updated transaction digest algorithm which is specified in BIP 143.

Remember each transaction input needs its own signature, and so some components of the digest algorithm can be cached and reused but others will be different depending on which input is being signed! Finish the transaction method `digest(input_index)` that computes the 32-byte message for signing an input.

### Notes

* **"Double SHA-256"** or `dSHA256 = sha256(sha256(data))`
* **Value** is the amount of the satoshis in the output being spent from. We added it to our `Input` class back in the "The input class" lesson, and just saved it there inside the class until now.
* **Scriptcode** is the raw bitcoin script being evaluated. We also added this to our `Input` class back in the "The input class" lesson.
* **All integers** are encoded as little-endian!

We'll dive into this more in the next section, but to spend from your pay-to-witness-public-key-hash (P2WPKH) address, your scriptcode would be:

`0x1976a914{20-byte-pubkey-hash}88ac`

...which decodes to the following bitcoin script:

```
OP_PUSHBYTES_25
OP_DUP
OP_HASH160
OP_PUSHBYTES_20
<20-byte-public-key-hash>
OP_EQUALVERIFY
OP_CHECKSIG
```

For more information about scriptcode see [BIP 143](https://github.com/bitcoin/bips/blob/master/bip-0143.mediawiki).

### Transaction Preimage Serialization

The raw transaction has a preimage that is the serialization of:

| Description | Name | Type | Size |
| :--- | :--- | :--- | :--- |
| Transaction version, default 2 | `version` | int | 4 |
| The dSHA256 of all outpoints from all inputs, serialized | `hashPrevouts` | bytes | 32 |
| The dSHA256 of all sequence values from all inputs, serialized | `hashSequence` | bytes | 32 |
| The serialized outpoint of the single input being signed | `outpoint` | bytes | 36 |
| The output script being spent from | `scriptcode` | bytes | (var) |
| The value in satoshis being spent by the single input being signed | `value` | int | 8 |
| The sequence value of the single input being signed | `sequence` | int | 4 |
| The dSHA256 of all outputs, serialized | `hashOutputs` | bytes | 32 |
| Transaction locktime, default 0 | `locktime` | int | 4 |
| Signature hash type, we will use 1 to indicate "ALL" | `sighash` | int | 4 |

> [!IMPORTANT]
> Finally, the message we sign is the double SHA-256 of all this serialized data.