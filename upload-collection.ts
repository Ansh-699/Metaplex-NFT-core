import fs from "fs";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { mplCore } from "@metaplex-foundation/mpl-core";
import { irysUploader } from "@metaplex-foundation/umi-uploader-irys";
import { createGenericFile, createSignerFromKeypair, signerIdentity } from "@metaplex-foundation/umi";

async function main() {
  const umi = createUmi("https://api.devnet.solana.com", "processed")
    .use(mplCore())
    .use(irysUploader());

  const keypairPath = `${process.env.HOME}/.config/solana/id.json`;
  const secretKey = Uint8Array.from(JSON.parse(fs.readFileSync(keypairPath, "utf8")));
  const keypair = umi.eddsa.createKeypairFromSecretKey(secretKey);
  const signer = createSignerFromKeypair(umi, keypair);
  umi.use(signerIdentity(signer));

  console.log("Uploading CyberDrifters collection metadata...\n");

  const imageBuffer = fs.readFileSync("./asset/collection.jpg"); 
  const imageFile = createGenericFile(imageBuffer, "collection.jpg", { contentType: "image/jpeg" });
  const [collectionImageUri] = await umi.uploader.upload([imageFile]);
  console.log(" Collection image uploaded:", collectionImageUri);

  const collectionJsonUri = await umi.uploader.uploadJson({
    name: "CyberDrifters",
    symbol: "CDRFT",
    description: "A 5-piece cyberpunk NFT collection of futuristic pilots drifting through neon skies.",
    image: collectionImageUri,
    external_url: "https://cyberdrifters.dev",
    attributes: [
      { trait_type: "Theme", value: "Cyberpunk" },
      { trait_type: "Edition Size", value: "5" },
    ],
  });

  console.log(" Collection metadata uploaded:", collectionJsonUri);
}

main().catch(console.error);
