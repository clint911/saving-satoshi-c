const crypto = require('crypto')

function findHashFromNonce(startingNonce) {
  // Start with the given number
  let nonce = startingNonce

  // Keep trying forever until we find the right one
  while (true) {
    // Convert our number to a string (sha256 needs text)
    const input = nonce.toString()

    // Create the hash fingerprint
    const hash = crypto.createHash('sha256')
                      .update(input)
                      .digest('hex')

    // Check if it starts with 5 zeroes
    if (hash.startsWith('00000')) {
      // Jackpot! Return the number that worked
      return nonce
    }

    // Not lucky yet, try the next number
    nonce++
  }
}
function main () {
   const nonce = findHashFromNonce(0);
    console.log(nonce);
}
main()
