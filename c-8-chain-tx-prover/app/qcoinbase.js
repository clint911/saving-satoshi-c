//BLOCK_SUBSIDY + TOTAL_TRANSACTION_FEES_IN_BLOCK = COINBASE_OUTPUT_VALUE
function getSubsidy(height) {
 let halvings = BigInt(Math.floor(height / 210000));
  if (halvings >= 33n) {
    return 0;
  }
  let subsidy = BigInt(5000000000);
  subsidy >>= halvings;

  return Number(subsidy);
}
