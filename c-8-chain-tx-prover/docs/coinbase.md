# The Coinbase Transaction

The first transaction in every block is called the **coinbase**. It may also be referred to as the "0th" transaction (referring to `txs[0]`) and it has a few very special properties. First of all, it has no inputs! This is because it does not spend any existing coins. Second, its output value is strictly defined by the protocol (despite what Vanderpoole might say!). This is the mechanism by which miners both collect fees from transactions, and generate new coins.

`BLOCK_SUBSIDY + TOTAL_TRANSACTION_FEES_IN_BLOCK = COINBASE_OUTPUT_VALUE`

It's fairly easy to understand how total transaction fees in a block are summed up, but where does that block subsidy value come from? How does every participant in the Bitcoin network determine exactly how much new Bitcoin miners are allowed to generate at any given time?

This is the algorithm written by Satoshi Nakamoto that has remained an immutable core property of the Bitcoin system since the beginning:

* Starting with the block #1 mined in 2009, the block subsidy is **50 BTC** (or 5,000,000,000 satoshis).
* Every **210,000 blocks**, that value is cut in half.

At block height `209,999` the subsidy was 50 BTC. In the very next block at height `210,000` the subsidy was 25 BTC, and so on. After 32 "halvings" the subsidy will be one single satoshi. The last halving will drop the subsidy to zero.

**AND THAT LAST HALVING WAS YESTERDAY!**

**Task:** Finish the implementation of the following function that accepts a block height as an argument and returns the value of the subsidy in satoshis.