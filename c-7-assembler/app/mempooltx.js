const json = require('../data/mempool.json')

class MempoolTransaction {
  constructor(json) {
    this.txid = json.txid;
    this.weight = json.weight;
    this.fee = json.fee;
    this.parents = json.parents;
  }
}

// Fix this!
function assembleBlock(mempool) {
  const block = [];
  for (const tx of mempool) {
    block.push(tx.txid);
  }
  return block;
}

function importMempoolFromJson(json) {
  const mempool = [];
  for (const tx of json) {
    mempool.push(new MempoolTransaction(tx));
  }
  return mempool;
}

function run() {
  const mempool = importMempoolFromJson(json);
  const block = assembleBlock(mempool);
  return block;
}
