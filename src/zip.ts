import { ZipArchive } from "archiver";
import { createWriteStream } from "node:fs";
import { mkdir, mkdtemp, realpath, rename, rm, stat } from "node:fs/promises";
import { dirname, extname, join, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";

const ZIP_EXTENSION = ".zip";

/**
 * Writes the contents of a package directory to a ZIP archive.
 *
 * @param param0 The input and output paths.
 * @param param0.packagePath Path to the directory to archive.
 * @param param0.outputPath Path to the output ZIP file.
 */
export async function createZip({
  packagePath,
  outputPath,
}: {
  packagePath: string;
  outputPath: string;
}) {
  if (extname(outputPath).toLowerCase() !== ZIP_EXTENSION) {
    throw new Error(`output-path must end with ${ZIP_EXTENSION}.`);
  }

  if (!(await stat(packagePath)).isDirectory()) {
    throw new Error(`package-path must point to a directory: ${packagePath}`);
  }

  const resolvedPackagePath = await realpath(packagePath);
  const outputParentPath = dirname(outputPath);
  await mkdir(outputParentPath, { recursive: true });

  const temporaryParentPath = await mkdtemp(
    join(await realpath(outputParentPath), ".openvpm-pack-"),
  );
  const temporaryZipPath = join(temporaryParentPath, `package${ZIP_EXTENSION}`);

  try {
    const zipArchive = new ZipArchive();
    zipArchive.on("warning", (error) => zipArchive.destroy(error));
    const written = pipeline(zipArchive, createWriteStream(temporaryZipPath));

    zipArchive.directory(resolvedPackagePath, false, (entry) => {
      const entryPath = resolve(resolvedPackagePath, entry.name);

      if (
        entryPath === temporaryParentPath ||
        entryPath.startsWith(`${temporaryParentPath}${sep}`)
      ) {
        return false;
      }

      return entry;
    });

    await Promise.all([written, zipArchive.finalize()]);

    await rename(temporaryZipPath, outputPath);
  } finally {
    await rm(temporaryParentPath, { recursive: true });
  }
}
