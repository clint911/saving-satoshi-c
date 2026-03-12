const Bitcoinrpc = require('@savingsatoshi/bitcoin_rpcjs');
const Bitcoin = new Bitcoinrpc();

const CODE_CHALLENGE_2_HEIGHT = 6929996;
let txCount = Infinity; // kept for compatibility (not used)

const getBlockHeight = (height) => {
    // Get all block hashes at the given height
    const blockHashes = Bitcoin.rpc('getblocksbyheight', height);

    let bestHash = null;
    let minCount = Infinity;

    // Iterate over each candidate block hash
    for (const hash of blockHashes) {
        // Get the full block data for this hash
        const block = Bitcoin.rpc('getblock', hash);

        // Number of transactions is the length of the 'txs' array
        const currentCount = block.txs.length;

        // Compare: if this block has fewer transactions than the current minimum
        if (currentCount < minCount) {
            minCount = currentCount;
            bestHash = hash;
        }
    }

    // Return the hash of the block with fewest transactions
    return bestHash;
};

// Execute and print the result
console.log(getBlockHeight(CODE_CHALLENGE_2_HEIGHT));