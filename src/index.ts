import { readInputs } from "./inputs.ts";
import { createZip } from "./zip.ts";
import { info, setFailed } from "@actions/core";

async function main() {
  const inputs = readInputs();

  await createZip(inputs);
  info(`Created ZIP archive: ${inputs.outputPath}`);
}

await main().catch((error: unknown) => {
  setFailed(error instanceof Error ? error.message : String(error));
});
