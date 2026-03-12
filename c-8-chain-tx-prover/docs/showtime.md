# Showtime

The cameras are rolling, two billion humans worldwide are tuned in to the live stream. Only a few minutes remain until the next commercial break. Deborah Chunk is sweating. Somehow, Holocat is also sweating. Somewhere on the other end of the call, Vanderpoole must be sweating, too. This is your moment.

Starting with the valid block just before the one you found at height `6929851`, find the longest chain of valid blocks you can. Store the chain as an array of block hashes. While you're at it, maintain an array of every invalid block you find as well, just to show the world how hard Vanderpoole tried to break Bitcoin. It doesn't matter what order these invalid block hashes are in, but your valid chain **MUST** start with the hash of block `6929850` followed by one block hash at each height all the way up to the chain tip.

Vanderpoole is sneaky! He mined valid blocks on top of invalid blocks, and invalid blocks on top of short chains of valid blocks! It's a maze, a minefield out there. You may need to keep track of several valid branches as you traverse the tree. There will be valid blocks with valid parents that are not in the longest chain! In the end, there will be only one valid leaf with a greater height than all the others.

Remember: Block objects returned by the JSON API have a property `prev` which identifies that block's parent by its hash.

## Block Validity Rules

A block is **ONLY** valid if:

1. Its coinbase output value is equal to the expected block subsidy plus the total transaction fees in the block.
2. The block is a child of another **VALID** block. This ensures a **VALID CHAIN**.

**Task:** Return a JSON object with two arrays labeled `valid` and `invalid`:

```json
{
  "valid": [...],
  "invalid": [...]
}
```
