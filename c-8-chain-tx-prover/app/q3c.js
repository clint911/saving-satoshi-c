const Bitcoinrpc = require('@savingsatoshi/bitcoin_rpcjs');
const Bitcoin = new Bitcoinrpc();
const BLOCK_HASH = "dab5708b1b3db05407e35b2004156d74f7bb5bed7f677743945cac1465b5838f";
const TX_HASH = "7bd09aa3b4795be2839d9159edff0811d6d4ec5a64abd81c0da1e73ab00bf520";


// First we need to find the block associated with the corresponding tx hash
// build a function that will call getTxFee when it finds a transaction with the correct TX_HASH
// this is the function that we will call for validation
const getBlockTxFee2 = () => {
  let block = Bitcoin.rpc("getblock", BLOCK_HASH);
  // YOUR CODE HERE
// first, lets loop through all the transactions in a block 
for (const tx of block.txs) {
  if (tx.txid === TX_HASH) {
    const txFee = getBlockTxFee(tx); 
    console.log(txFee); 
    return txFee; 
  }
  return 0;
}
  return 0;
}

// Now let's find the miner's fee for this transaction.
// with the transaction from above determine the fee paid to miners
const getTxFee2 = (tx) => {
  let fee = 0;
  // YOUR CODE HERE
  // initializing input and output values 
  let inputTotal = 0; 
  let outputTotal = 0; 
  for (const inp of tx.inputs) {
    inputTotal += inp.value; 
  }
  for (const out of tx.outputs) {
    outputTotal += out.value;
  }
  fee =  inputTotal - outputTotal
  return fee;
}

const getBlockTxFee = () => {
    let block = Bitcoin.rpc("getblock", BLOCK_HASH);
    for (const tx of block["txs"]) {
      if (tx["txid"] === TX_HASH){
        return getTxFee(tx);
    }
  }
}

// Now let's find the miner's fee for this transaction.
// with the transaction from above determine the fee paid to miners
const getTxFee = (tx) =>{
  let fee = 0;
  for (const input of tx["inputs"]) {
        fee+=input["value"];
  }
  for (const ouput of tx["outputs"]) {
      fee-=ouput["value"];
  }
  return fee;
}