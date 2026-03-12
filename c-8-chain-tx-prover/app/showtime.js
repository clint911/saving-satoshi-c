const Bitcoinrpc = require('@savingsatoshi/bitcoin_rpcjs');
const Bitcoin = new Bitcoinrpc();

const getTxFee = (tx) => {
    let fee = 0;
  for (const input of tx["inputs"]) {
        fee+=input["value"];
  }
  for (const ouput of tx["outputs"]) {
      fee-=ouput["value"];
  }
  return fee;
}

function getSubsidy(height) {


   let halvings = BigInt(Math.floor(height / 210000));
  if (halvings >= 33n) {
    return 0;
  }
  let subsidy = BigInt(5000000000);
  subsidy >>= halvings;

  return Number(subsidy);
}



function validateBlock(block) {


  let subsidy = getSubsidy(block["height"]);
  let fee = 0;
  for (let i = 1; i < block["txs"].length; i++) {
    fee += getTxFee(block["txs"][i]);
  }

  return subsidy + fee === block["txs"][0]["outputs"][0]["value"];
}


const showtime = () => {
  // YOUR CODE HERE
  let height = 6929851;
    let tips = {};
    let prevs = {};
    let invalid = [];
    let valid = [];
    let last = Bitcoin.rpc("getinfo")["blocks"];
    while (height <= last) {
        let candidates = Bitcoin.rpc("getblocksbyheight", height);
        for (let bhash of candidates) {
            let block = Bitcoin.rpc("getblock", bhash);
            // Don't even bother checking blocks with invalid parents
            if (invalid.includes(block["prev"]) || !validateBlock(block)) {
                invalid.push(bhash);
                continue;
            }
            // Valid blocks replace their parents in the tips list, extending the branch
            if (tips[block["prev"]]) {
                delete tips[block["prev"]];
            }
            tips[block["hash"]] = block;
            // save prev mapping for final output
            prevs[bhash] = block["prev"];
        }
        height += 1;
    }

    // this is the tip of the longest valid chain
    let best = Object.values(tips).reduce(function(a, b) {
        return a["height"] > b["height"] ? a : b;
    });
    // now reconstruct the chain of parent blocks
    let best_hash = best["hash"];
    valid.push(best_hash);
    while (prevs[best_hash]) {
        let prev = prevs[best_hash];
        valid.push(prev);
        best_hash = prev;
    }
    // reverse it because the instructions said to start low and go to tip
    valid.reverse();
    return {
        valid: valid,
        invalid: invalid
    };
}
