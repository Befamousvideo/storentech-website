import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { createServer } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public/llms-full.txt");

const server = await createServer({
  configFile: false,
  root,
  plugins: [react()],
  resolve: {
    alias: {
      "@": join(root, "src"),
      "server-only": join(root, "src/test/server-only-stub.ts"),
    },
  },
});

try {
  const mod = await server.ssrLoadModule("/src/lib/llms-full.tsx");
  const text = mod.buildLlmsFullTxt();
  writeFileSync(out, text);
  const bytes = Buffer.byteLength(text, "utf8");
  console.log(`Wrote ${out} (${bytes} bytes)`);
} finally {
  await server.close();
}
