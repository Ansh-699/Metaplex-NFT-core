import fs from "fs";
import path from "path";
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

  const nfts = [
    { name: "Neon Ronin", file: "samurai.jpg", desc: "Cyberpunk samurai with glowing katana and violet armor." },
    { name: "Chrome Drifter", file: "car.jpg", desc: "Futuristic racer speeding through neon tunnels." },
    { name: "Synth Valkyrie", file: "girl.jpg", desc: "Female pilot in holographic exosuit soaring in neon skies." },
    { name: "Circuit Monk", file: "monk.jpg", desc: "Cyber-monk meditating in circuits of glowing energy." },
    { name: "Quantum Renegade", file: "hacker.jpg", desc: "Hacker rebel surrounded by holographic code." },
  ];

  console.log("Starting upload to Arweave via Irys...\n");

  for (const nft of nfts) {
    const imagePath = path.join("./asset", nft.file);
    const imageBuffer = fs.readFileSync(imagePath);
    const imageFile = createGenericFile(imageBuffer, nft.file, {
      contentType: "image/jpeg",
    });

    const [imageUri] = await umi.uploader.upload([imageFile]);
    console.log(`${nft.name} image uploaded: ${imageUri}`);

    const jsonUri = await umi.uploader.uploadJson({
      name: nft.name,
      description: nft.desc,
      image: imageUri,
      attributes: [
        { trait_type: "Collection", value: "CyberDrifters" },
        { trait_type: "Theme", value: "Cyberpunk" },
      ],
    });

    console.log(`${nft.name} metadata uploaded: ${jsonUri}\n`);
  }

  console.log("All uploads complete!");
}

main().catch(console.error);
