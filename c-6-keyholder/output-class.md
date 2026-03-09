# Problem Statement

We need to complete the `Output` class to represent a Bitcoin transaction output. The task has two parts: decoding a Bech32 address to extract the witness script, and serializing the output into a specific binary format.

## Problem Analysis

The `Output` class must:

- **In `from_options(addr, value)`**: Decode a Bech32 address (like `bc1...`) to get the witness version and witness program data (the script). The `value` is in satoshis.
- **In `serialize()`**: Produce a byte array according to this structure:

| Description | Field | Type | Size (Bytes) |
| :--- | :--- | :--- | :--- |
| Satoshis being sent | `value` | bytes | 8 |
| Total length of the following witness program | `length` | int | 1 |
| Witness version | `version` | int | 1 |
| Length of witness program data | `length` | int | 1 |
| Witness program data | `index` | bytes | (var) |

Integers are serialized little-endian. The witness program consists of `<version> <data length> <data>`, so its total length is `1 + 1 + len(data)`.

## Approach

### 1. Decode the address
- Bech32 addresses have the format `hrp + '1' + data`. Extract the human-readable part (hrp) by splitting at the first `'1'`.
- Use the library’s `decode(hrp, addr)` function. It returns `{ version, program }` where `program` is an array of bytes (the witness data).
- Store `version` and `program` in the instance, along with the `value`.

### 2. Serialize the output
- Allocate a `Buffer` large enough: `8 (value) + 1 (total length) + 1 (version) + 1 (data length) + data.length`.
- Write the 8‑byte value in little‑endian order using `BigInt` to avoid 53‑bit precision issues.
- Compute total witness program length: `1 + 1 + data.length`. Write it as one byte.
- Write the version as one byte.
- Write the data length as one byte.
- Append the raw witness data bytes.

## Solution Details

- **Address decoding**: The Bech32 library’s `decode` function validates the checksum, extracts the version, and converts the 5‑bit data back to 8‑bit bytes, giving us the exact witness program data.
- **Serialization layout**: Following the specification exactly ensures the output can be parsed correctly by Bitcoin consensus rules. The two length fields are necessary because the witness program is a version byte followed by a data push (which itself has a length prefix).
- **Data types**: Using `BigInt` for the 8‑byte value avoids overflow for large satoshi amounts. All integer fields fit in one byte, as witness programs are short (max data length 40 bytes).
- **Error handling**: Basic checks (address format, decode success) prevent invalid inputs.

The class now correctly transforms a Bech32 address and satoshi amount into a binary transaction output ready for inclusion in a transaction.

### Implementation
The solution is implemented in:
```javascript
output-class.js
```
