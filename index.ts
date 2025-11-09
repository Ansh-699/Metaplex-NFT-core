import fs from "fs";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import {
  createV1,
  mplCore,
  createCollectionV1,
  getAssetV1GpaBuilder,
  Key,
  updateAuthority,
} from "@metaplex-foundation/mpl-core";
import type { TransactionBuilderSendAndConfirmOptions } from "@metaplex-foundation/umi";
import { generateSigner, signerIdentity, createSignerFromKeypair } from "@metaplex-foundation/umi";

const umi = createUmi("https://api.devnet.solana.com", "processed").use(mplCore());

const keypairPath = `${process.env.HOME}/.config/solana/id.json`;
const secretKey = Uint8Array.from(JSON.parse(fs.readFileSync(keypairPath, "utf8")));
const umiKeypair = umi.eddsa.createKeypairFromSecretKey(secretKey);
const payer = createSignerFromKeypair(umi, umiKeypair);

umi.use(signerIdentity(payer));

const txConfig: TransactionBuilderSendAndConfirmOptions = {
  send: { skipPreflight: true },
  confirm: { commitment: "processed" },
};

async function main() {
  console.log("Using wallet:", payer.publicKey.toString());

  const collectionAddress = generateSigner(umi);
  const collectionUpdateAuthority = generateSigner(umi);

  console.log("Creating Collection:", collectionAddress.publicKey.toString());

  await createCollectionV1(umi, {
    name: "CyberDrifters",
    uri: "https://gateway.irys.xyz/146VoMiFpqSeMsjrdcAwdQ3Q99bVVfue5PVuyuFBCgpf",
    collection: collectionAddress,
    updateAuthority: collectionUpdateAuthority.publicKey,
   
  }).sendAndConfirm(umi, txConfig);

  console.log("Collection created at:", collectionAddress.publicKey.toString());

  const nftList = [
    { name: "Neon Ronin", uri: "https://gateway.irys.xyz/3fUnwVBbKpERnRrSjHte25bBjXTePNFezRcfUZehCkjY" },
    { name: "Chrome Drifter", uri: "https://gateway.irys.xyz/3KGZZe6EwK8SUS2pcQPeoV5vCEqC3hmejMZidmtnkrik" },
    { name: "Synth Valkyrie", uri: "https://gateway.irys.xyz/C5vCjgGZBkY5zTZnbMnkjF6PwyFmcMGYTEPJHtmC8Fsa" },
    { name: "Circuit Monk", uri: "https://gateway.irys.xyz/GhL1FKAnkyV8vD357z1yoiXF4Drckh4r5QAQZPNYLKXy" },
    { name: "Quantum Renegade", uri: "https://gateway.irys.xyz/GYH8n4vJofFcvtJsTBnakb3etM8f5FXL3knx5sxefcZ3" },
  ];

  const mintedAssets: string[] = [];

  for (const nft of nftList) {
    const asset = generateSigner(umi);
    console.log(`Minting ${nft.name}...`);
    await createV1(umi, {
      name: nft.name,
      uri: nft.uri,
      asset: asset,
      collection: collectionAddress.publicKey,
      authority: collectionUpdateAuthority,
    }).sendAndConfirm(umi, txConfig);

    console.log(`Minted ${nft.name} at: ${asset.publicKey.toString()}\n`);
    mintedAssets.push(asset.publicKey.toString());
  }

  const assetsByOwner = await getAssetV1GpaBuilder(umi)
    .whereField("key", Key.AssetV1)
    .whereField("owner", payer.publicKey)
    .getDeserialized();

  console.log("Assets owned by you:", assetsByOwner.length);

  const assetsByCollection = await getAssetV1GpaBuilder(umi)
    .whereField("key", Key.AssetV1)
    .whereField(
      "updateAuthority",
      updateAuthority("Collection", [collectionAddress.publicKey])
    )
    .getDeserialized();

  console.log("Assets in collection:", assetsByCollection.length);

// Transfer the first NFT to a random new wallet (optional test)
//   const recipient = generateSigner(umi);
//   await transferV1(umi, {
//     asset: mintedAssets[0],
//     newOwner: recipient.publicKey,
//     collection: collectionAddress.publicKey,
//   }).sendAndConfirm(umi, txConfig);

//   console.log(`${nftList[0].name} transferred to: ${recipient.publicKey.toString()}`);
}

main().catch(console.error);
