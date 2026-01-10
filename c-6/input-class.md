Looking at the Input class implementation

Here we have code for two classes: an Input class and an Outpoint (not "output"!) class.

Inputs come from unspent transaction outputs. If you provide the description of an output to the from_output() method, it will create an instance of the Input class:

from_output(txid: str, vout: int, value: int, scriptcode: bytes)

The first two arguments are:

1. txid: the ID of the transaction that created the output, and

2. vout: the index of the output in the transaction's entire list of outputs

Together, these two pieces of information make up an Outpoint. Eventually we will pass in the txid and vout values that came from executing the listunspent command in the previous exercise.

The second two arguments are the value of the output we want to spend (in satoshis) and something called a scriptcode. That data is not needed until later so let's temporarily use an empty byte array.

Hashes in bitcoin are reversed

Why do we reverse hashes in bitcoin?
Avatar, but only when presented to or entered by a user. When a hash is provided in hexadecimal format, the byte order must be reversed before storing or transmitting the data as raw bytes.

You can see an example of this in the from_output() method where it handles the txid argument.

We also need a serialize() method that returns a byte array according to the specification. This is how the transaction is actually sent between nodes on the network, and how it is expressed in a block:

## Outpoint

| Description | Name | Type | Size |
|-------------|------|------|------|
| Hash of transaction being spent from | txid | bytes | 32 |
| Position of output being spent in the transaction's output array | index | int | 4 |

## Input

| Description | Name | Type | Size |
|-------------|------|------|------|
| txid and output index being spent from | outpoint | bytes | 36 |
| ScriptSig length (always 0 for Segregated Witness) | length | int | 1 |
| Always empty for Segregated Witness | script | bytes | 0 |
| Default value is 0xffffffff but can be used for relative timelocks | sequence | int | 4 |

Remember: integers in bitcoin are serialized little-endian

What is endianness?
Avatar refers to the order of bytes in a multi-byte number. In little-endian format, the least significant byte is stored first, while in big-endian format, the most significant byte is stored first. Bitcoin uses little-endian format for serializing integers.