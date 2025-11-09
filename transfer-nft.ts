import fs from "fs";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { mplCore, transferV1 } from "@metaplex-foundation/mpl-core";
import { createSignerFromKeypair, signerIdentity, publicKey } from "@metaplex-foundation/umi";
import type { TransactionBuilderSendAndConfirmOptions } from "@metaplex-foundation/umi";

const umi = createUmi("https://api.devnet.solana.com", "processed").use(mplCore());

const keypairPath = `${process.env.HOME}/.config/solana/id.json`;
const secretKey = Uint8Array.from(JSON.parse(fs.readFileSync(keypairPath, "utf8")));
const keypair = umi.eddsa.createKeypairFromSecretKey(secretKey);
const payer = createSignerFromKeypair(umi, keypair);

umi.use(signerIdentity(payer));

const txConfig: TransactionBuilderSendAndConfirmOptions = {
  send: { skipPreflight: true },
  confirm: { commitment: "processed" },
};


const CYBERDRIFTERS_COLLECTION = "9ddSZujuZrYvajs3bKH1KRTWWQAgx2WA6B1fysu5LDT7";

const CYBERDRIFTERS_NFTS = {
  NEON_RONIN: "WHutzLBcik7fSjnrFWQn9xc1HEfYLGg8osi2fA3KDts",
  CHROME_DRIFTER: "9tX3UHzt3kpVDzNwQKrzTz4eaQajnayRXw7adZYnsNPa",
  SYNTH_VALKYRIE: "Fp9HV77fCQHS3Rryqc5wD54WyJdwxTmJvJrC8XRzFjTj",
  CIRCUIT_MONK: "9LptezLoKzqFUAkhPH8NzZUVRy1K9j8myH9FVoQuNhKT",
  QUANTUM_RENEGADE: "5peFR8HpRdmVZ2yXxr9dv6itRCRoMCUStxkevQEn4PNA",
};
 
const ASSET_PUBKEY = CYBERDRIFTERS_NFTS.NEON_RONIN; 
const COLLECTION_PUBKEY = CYBERDRIFTERS_COLLECTION;
const RECIPIENT_PUBKEY = "recipient_wallet_here";

async function main() {
  console.log("Using wallet:", payer.publicKey.toString());
  console.log("NFT to transfer:", ASSET_PUBKEY);
  console.log("Recipient wallet:", RECIPIENT_PUBKEY);

  await transferV1(umi, {
    asset: publicKey(ASSET_PUBKEY),
    newOwner: publicKey(RECIPIENT_PUBKEY),
    collection: publicKey(COLLECTION_PUBKEY),
  }).sendAndConfirm(umi, txConfig);

  console.log(`NFT ${ASSET_PUBKEY} successfully transferred to ${RECIPIENT_PUBKEY}`);
}

main().catch(console.error);
