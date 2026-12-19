// Writes media/shortcut-qr.svg, the QR code shown next to "Get the Shortcut" on
// computers. Run with `npm run qr` after changing the Shortcut link.
import QRCode from "qrcode";
import { writeFile } from "node:fs/promises";

const url = "https://www.icloud.com/shortcuts/8c066d72f1ff49f39fcb05c713ca2f9c";
const svg = await QRCode.toString(url, {
  type: "svg",
  margin: 0,
  errorCorrectionLevel: "M",
  color: { dark: "#111827", light: "#ffffff" },
});
await writeFile(new URL("../media/shortcut-qr.svg", import.meta.url), svg);
console.log("wrote media/shortcut-qr.svg for", url);
