import fs from "node:fs";
import path from "node:path";
import { PRODUCT_IMAGES_DIR } from "../config/uploads.js";

// Photos that ship with the repo (seed-assets/products). The uploads folder can be an empty
// volume on a fresh deploy, so we create it and copy in any photo that is not there yet.
// Existing files are never overwritten, so photos uploaded from the admin are safe.
const SEED_DIR = path.resolve(process.cwd(), "seed-assets", "products");

export function prepareUploads(): void {
  fs.mkdirSync(PRODUCT_IMAGES_DIR, { recursive: true });
  if (!fs.existsSync(SEED_DIR)) return;

  for (const file of fs.readdirSync(SEED_DIR)) {
    const target = path.join(PRODUCT_IMAGES_DIR, file);
    if (!fs.existsSync(target)) fs.copyFileSync(path.join(SEED_DIR, file), target);
  }
}
