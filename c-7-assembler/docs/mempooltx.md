# Code Challenge

This is the code you find on Vanderpoole's server. It imports the current mempool from a JSON file and stores all the unconfirmed transactions in memory as instances of the `MempoolTransaction` class. The function that Vanderpoole has crippled is `assembleBlock()`. If you run the code as Vanderpoole left it, you will see the problem right away.

You need to fix the block assembly function not only to build valid blocks but also maximize the fees in the block, so the miners can earn the most profit possible given the consensus rules. The most critical consensus rules you will need to pay attention to restrict the total transaction weight.

## What are weighted units?

Avatar and the order of transactions

## What order do transactions need to be in a block?

Avatar in the block.

You can make the following assumptions to complete your mission:

* All transactions in the mempool have already been verified as valid.
* The coinbase transaction, and the weight it contributes to the block, can be ignored.

You can [view the entire raw mempool JSON file](../data/mempool.json).

Or browse an excerpt of the file in this table for some basic patterns:

| Transaction ID | Fee (Satoshis) | Weight (WU) | Ancestors |
| :--- | :--- | :--- | :--- |
| b27f86d3 | 43430 | 2020 | - |
| c27b4d2e | 30168 | 1676 | bd1d83ca, f29aec75 |
| 18725711 | 5520 | 1840 | 3c64a457, 3c8abf73 |
| 92b1ecf5 | 24302 | 1676 | 398695a6, 10025d80 |
| 8e8c8624 | 8990 | 1160 | 01f6094b |
| 5f6c9a80 | 13716 | 1524 | 64121ab1 |
| e140fa46 | 13020 | 1488 | 7675c31c |
| d7066e71 | 16416 | 1152 | - |
| 88016f17 | 15200 | 1600 | 5e518bbe |
| 8fa820d5 | 20221 | 1108 | 38a62dcc |

For the rest of the transaction data, you can [view the full JSON file](../data/mempool.json).