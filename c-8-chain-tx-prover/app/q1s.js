const Bitcoinrpc = require('./lib/bitcoin_rpc');
const Bitcoin = new Bitcoinrpc();

// Call getinfo RPC method and print the difficulty field
console.log(Bitcoin.rpc('getinfo').difficulty);
