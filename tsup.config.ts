import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/get-credentials.ts"],
  format: "esm",
  target: "node22",
  outDir: "dist",
  clean: true,
  banner: {
    js: "#!/usr/bin/env node",
  },
});
