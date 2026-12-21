import { getInput } from "@actions/core";
import { resolve } from "node:path";

/**
 * Resolved action inputs.
 */
export type Inputs = {
  /** Absolute path to the VPM package directory. */
  packagePath: string;
  /** Absolute path to the output ZIP file. */
  outputPath: string;
  /** Rules for excluding paths from the ZIP archive. */
  ignoreRules: string;
};

/**
 * Reads action inputs and resolves relative paths against the current working directory.
 */
export function readInputs(): Inputs {
  const cwd = process.cwd();

  const packagePath = getInput("package_path");
  const outputPath = getInput("output_path");

  if (!packagePath) {
    throw new Error("package-path must not be empty.");
  }

  if (!outputPath) {
    throw new Error("output-path must not be empty.");
  }

  return {
    packagePath: resolve(cwd, packagePath),
    outputPath: resolve(cwd, outputPath),
    ignoreRules: getInput("ignore", { trimWhitespace: false }),
  };
}
