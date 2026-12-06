#!/usr/bin/env node
process.env.NITRO_HOST = process.env.NITRO_HOST || "0.0.0.0";
process.env.NITRO_PORT = process.env.PORT || process.env.NITRO_PORT || "3000";

await import(new URL("../dist/server/index.mjs", import.meta.url).href);
