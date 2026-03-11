const json = require('../data/mempool.json');

class MempoolTransaction {
  constructor(json) {
    this.txid = json.txid;
    this.weight = json.weight;
    this.fee = json.fee;
    this.parents = json.parents || [];
  }
}

const MAX_BLOCK_WEIGHT = 4000000; // 4 million weight units

function assembleBlock(mempool) {
  /**
   * PHASE 1: BUILD LOOKUP STRUCTURES
   * 
   * Create a Map for O(1) transaction lookups by txid. This is essential because
   * we'll need to repeatedly access transaction data during ancestor traversal and
   * block assembly. Without this, we'd have O(n) lookups throughout the algorithm.
   * 
   * Why: Transactions in the mempool may have dependencies (parents), and we need
   * to quickly resolve these dependencies without scanning the entire mempool array.
   */
  const txMap = new Map();
  for (const tx of mempool) {
    txMap.set(tx.txid, tx);
  }

  /**
   * MEMOIZATION CACHE FOR ANCESTOR COMPUTATION
   * 
   * Store computed ancestor sets to avoid redundant recursive traversals.
   * This is critical for performance because multiple transactions may share
   * common ancestors, and without caching, we'd recompute the same ancestor
   * chains repeatedly.
   * 
   * Why: In a mempool with dependency chains, ancestor computation is expensive.
   * For example, if tx A depends on tx B which depends on tx C, computing ancestors
   * for both A and B would traverse C twice without caching. With caching, we
   * compute each ancestor set exactly once.
   */
  const ancestorCache = new Map();

  /**
   * ANCESTOR TRAVERSAL FUNCTION
   * 
   * Recursively computes the complete set of ancestors (both direct parents and
   * indirect ancestors) for a given transaction. This is essential for the
   * "ancestor fee rate" prioritization strategy.
   * 
   * Algorithm:
   * 1. Check cache first - if we've already computed this, return immediately
   * 2. Get the transaction from txMap
   * 3. For each direct parent:
   *    - Add it to the ancestors set
   *    - Recursively get that parent's ancestors
   *    - Add all of those to our ancestors set (transitive closure)
   * 4. Cache the result before returning
   * 
   * Why this matters: In Bitcoin block assembly, a transaction cannot be included
   * without all its ancestors. By computing the full ancestor set upfront, we can
   * later determine the exact "package" of transactions that must be included together.
   * 
   * Returns: A Set of txids representing all ancestors (direct and indirect)
   */
  function getAncestors(txid) {
    if (ancestorCache.has(txid)) return ancestorCache.get(txid);
    const tx = txMap.get(txid);
    const ancestors = new Set();
    for (const parent of tx.parents) {
      ancestors.add(parent);
      const parentAncestors = getAncestors(parent);
      for (const p of parentAncestors) ancestors.add(p);
    }
    ancestorCache.set(txid, ancestors);
    return ancestors;
  }

  /**
   * PHASE 2: COMPUTE ANCESTOR FEE RATES
   * 
   * For each transaction, calculate the combined fee and weight of the transaction
   * plus ALL its ancestors. This is the foundation of the "ancestor fee rate"
   * prioritization strategy.
   * 
   * Why this approach:
   * - In Bitcoin, a transaction cannot be mined without its ancestors being mined first
   * - Therefore, when considering whether to include a transaction, we must account
   *   for the cost (weight) of including all its ancestors
   * - The "ancestor fee rate" = (tx.fee + sum of ancestor fees) / (tx.weight + sum of ancestor weights)
   * - This metric tells us: "What's the effective fee rate if we include this transaction
   *   and all its dependencies?"
   * 
   * Why BigInt: Fees can be large numbers, and we need exact arithmetic without
   * floating-point rounding errors that could affect prioritization decisions.
   * 
   * Data structure: totals Map stores { fee: BigInt, weight: number } for each txid
   */
  const totals = new Map();
  for (const tx of mempool) {
    const ancestors = getAncestors(tx.txid);
    let totalFee = BigInt(tx.fee);
    let totalWeight = tx.weight;
    for (const a of ancestors) {
      const aTx = txMap.get(a);
      totalFee += BigInt(aTx.fee);
      totalWeight += aTx.weight;
    }
    totals.set(tx.txid, { fee: totalFee, weight: totalWeight });
  }

  /**
   * PHASE 3: SORT BY ANCESTOR FEE RATE (DESCENDING)
   * 
   * Sort all transactions by their ancestor fee rate in descending order.
   * This creates a priority queue where transactions with the highest "bang for buck"
   * (considering their dependencies) are processed first.
   * 
   * Greedy Strategy Rationale:
   * - We want to maximize total fees in the block subject to the weight constraint
   * - By processing transactions in order of ancestor fee rate (highest first),
   *   we greedily select the most fee-efficient packages
   * - This is a greedy approximation to the knapsack problem
   * 
   * Comparison Method (Cross-Multiplication):
   * - We compare fee rates without division: (a.fee / a.weight) vs (b.fee / b.weight)
   * - Instead of dividing (which loses precision), we cross-multiply:
   *   a.fee * b.weight vs b.fee * a.weight
   * - This avoids floating-point errors and maintains exact integer arithmetic
   * - Example: comparing 5/2 vs 3/1 becomes 5*1 vs 3*2 → 5 vs 6 (exact result)
   * 
   * Sort order: Descending (highest fee rate first) for greedy selection
   */
  const txids = mempool.map(tx => tx.txid);
  txids.sort((a, b) => {
    const ta = totals.get(a);
    const tb = totals.get(b);
    // Compare a.fee / a.weight vs b.fee / b.weight using cross multiplication
    // to avoid floating point inaccuracies.
    const left = ta.fee * BigInt(tb.weight);
    const right = tb.fee * BigInt(ta.weight);
    return left > right ? -1 : left < right ? 1 : 0;
  });

  /**
   * PHASE 4: BLOCK ASSEMBLY STATE
   * 
   * Initialize data structures for the greedy block assembly loop:
   * - included: Set of txids already added to the block (for O(1) membership checks)
   * - block: Ordered array of txids in the block (maintains topological order)
   * - blockWeight: Running total of weight used in the block (for constraint checking)
   */
  const included = new Set();      // transactions already in block
  const block = [];                // ordered list of txids
  let blockWeight = 0;

  /**
   * HELPER FUNCTION: ADD TRANSACTION WITH ANCESTORS
   * 
   * Recursively adds a transaction and all its missing ancestors to the block,
   * ensuring correct topological ordering (parents before children).
   * 
   * Algorithm (Depth-First):
   * 1. If transaction already included, return (base case)
   * 2. Recursively add all parents first (ensures dependencies are satisfied)
   * 3. Mark this transaction as included
   * 4. Append to block array
   * 
   * Why this works:
   * - By processing parents before children, we guarantee that when a transaction
   *   is added, all its dependencies are already in the block
   * - This maintains the Bitcoin consensus rule: a transaction is only valid if
   *   all its inputs (from parent transactions) are available
   * - The recursion naturally handles chains of arbitrary depth
   * 
   * Why we need this: When we decide to include a transaction, we must also include
   * all its ancestors. This function handles that requirement while maintaining order.
   */
  function addWithAncestors(txid) {
    if (included.has(txid)) return;
    const tx = txMap.get(txid);
    // Add parents first
    for (const parent of tx.parents) {
      addWithAncestors(parent);
    }
    // Now add the transaction itself
    included.add(txid);
    block.push(txid);
  }

  /**
   * HELPER FUNCTION: COMPUTE MISSING WEIGHT
   * 
   * Calculates the total weight of a transaction and all its ancestors that are
   * NOT yet in the block. Also populates the `missing` Set with those txids.
   * 
   * Algorithm (Depth-First):
   * 1. If transaction already included, return 0 (no additional weight needed)
   * 2. If transaction already counted in this call, return 0 (avoid double-counting)
   * 3. Add this transaction's weight to the total
   * 4. Mark as counted in the `missing` set
   * 5. Recursively add weight of all parents
   * 6. Return total weight
   * 
   * Why this is needed:
   * - Before deciding to include a transaction, we need to know the TOTAL weight
   *   of the entire package (transaction + all missing ancestors)
   * - This allows us to check if the package fits within MAX_BLOCK_WEIGHT
   * - Without this, we might include a transaction that fits, but then discover
   *   its ancestors don't fit, leading to an invalid block
   * 
   * Why the `missing` Set:
   * - We need to know which transactions to add (passed to addWithAncestors)
   * - The Set prevents double-counting in complex ancestor graphs
   * - Example: if tx A has parents B and C, and both B and C have parent D,
   *   we only count D's weight once
   * 
   * Returns: Total weight of transaction and all missing ancestors
   */
  function computeMissingWeight(txid, missing) {
    if (included.has(txid)) return 0;
    if (missing.has(txid)) return 0; // already counted
    const tx = txMap.get(txid);
    let total = tx.weight;
    missing.add(txid);
    for (const parent of tx.parents) {
      total += computeMissingWeight(parent, missing);
    }
    return total;
  }

  /**
   * PHASE 5: GREEDY BLOCK ASSEMBLY LOOP
   * 
   * Iterate through transactions in order of ancestor fee rate (highest first).
   * For each transaction, attempt to add it and all its missing ancestors to the block,
   * subject to the MAX_BLOCK_WEIGHT constraint.
   * 
   * Algorithm Overview:
   * 1. Process transactions in sorted order (highest ancestor fee rate first)
   * 2. Skip if already included (may have been added as an ancestor of a previous tx)
   * 3. Calculate total weight needed for this transaction + missing ancestors
   * 4. If it fits within remaining block capacity, add it
   * 5. Continue until all transactions are processed or block is full
   * 
   * Why this greedy approach works well:
   * - By prioritizing high fee-rate transactions, we maximize total fees in the block
   * - The ancestor fee rate metric ensures we account for dependencies correctly
   * - This is a proven heuristic used in Bitcoin Core's block template generation
   * - While not guaranteed optimal (knapsack is NP-hard), it produces excellent results
   * 
   * Key insight: A transaction might be skipped initially (doesn't fit), but could be
   * added later as an ancestor of a higher-priority transaction. The algorithm handles
   * this naturally through the `included` set check.
   */
  for (const txid of txids) {
    if (included.has(txid)) continue;

    /**
     * STEP 1: CALCULATE PACKAGE WEIGHT
     * 
     * Determine the total weight of this transaction plus all its ancestors
     * that aren't already in the block. The `missing` Set is populated with
     * the txids that would need to be added.
     * 
     * Why we do this before committing:
     * - We need to know the exact cost (weight) of including this transaction
     * - This allows us to make an informed decision about whether it fits
     * - The `missing` set will be used by addWithAncestors to add them in order
     */
    const missing = new Set();
    const addWeight = computeMissingWeight(txid, missing);
    if (addWeight === 0) continue; // already included (should not happen)

    /**
     * STEP 2: CAPACITY CHECK AND COMMIT
     * 
     * Check if the entire package (transaction + missing ancestors) fits within
     * the remaining block capacity. If yes, add all transactions in the package.
     * 
     * Why this check is critical:
     * - Bitcoin blocks have a hard limit of 4,000,000 weight units
     * - We cannot exceed this limit or the block will be invalid
     * - By checking before adding, we ensure the block stays valid
     * 
     * Why we add the whole package:
     * - If we add the transaction, we MUST add all its ancestors (Bitcoin consensus rule)
     * - addWithAncestors handles this recursively, ensuring correct topological order
     * - The `included` set prevents duplicate additions
     * 
     * Why we update blockWeight:
     * - We need to track remaining capacity for subsequent transactions
     * - This ensures we don't exceed MAX_BLOCK_WEIGHT
     */
    if (blockWeight + addWeight <= MAX_BLOCK_WEIGHT) {
      // Add all missing transactions in correct order
      // We call addWithAncestors on the original txid; it will recursively add ancestors first.
      addWithAncestors(txid);
      blockWeight += addWeight;
    }
  }

  return block;
}

function importMempoolFromJson(json) {
  return json.map(tx => new MempoolTransaction(tx));
}

function run() {
  const mempool = importMempoolFromJson(json);
  return assembleBlock(mempool);
}