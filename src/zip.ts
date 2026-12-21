import { ZipArchive } from "archiver";
import createIgnore from "ignore";
import { createWriteStream, lstatSync } from "node:fs";
import { mkdir, mkdtemp, realpath, rename, rm, stat } from "node:fs/promises";
import { dirname, extname, join, posix, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";

const ZIP_EXTENSION = ".zip";
const META_EXTENSION = ".meta";

/**
 * Writes the contents of a package directory to a ZIP archive.
 *
 * @param param0 The input and output paths.
 * @param param0.packagePath Path to the directory to archive.
 * @param param0.outputPath Path to the output ZIP file.
 * @param param0.ignoreRules Rules for excluding paths from the ZIP archive.
 */
export async function createZip({
  packagePath,
  outputPath,
  ignoreRules,
}: {
  packagePath: string;
  outputPath: string;
  ignoreRules: string;
}) {
  if (extname(outputPath).toLowerCase() !== ZIP_EXTENSION) {
    throw new Error(`output-path must end with ${ZIP_EXTENSION}.`);
  }

  if (!(await stat(packagePath)).isDirectory()) {
    throw new Error(`package-path must point to a directory: ${packagePath}`);
  }

  const ignore = createIgnore({ ignorecase: false }).add(ignoreRules);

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
      const relativeEntryPath = entry.name.split(sep).join("/");
      const absoluteEntryPath = resolve(resolvedPackagePath, relativeEntryPath);

      if (
        absoluteEntryPath === temporaryParentPath ||
        absoluteEntryPath.startsWith(`${temporaryParentPath}${sep}`)
      ) {
        return false;
      }

      const isDirectory = entry.stats?.isDirectory();

      if (
        ignore.ignores(
          isDirectory ? `${relativeEntryPath}/` : relativeEntryPath,
        )
      ) {
        return false;
      }

      if (!isDirectory && posix.extname(relativeEntryPath) === META_EXTENSION) {
        const assetPath = relativeEntryPath.slice(0, -META_EXTENSION.length);

        if (
          ignore.ignores(assetPath) ||
          (ignore.ignores(`${assetPath}/`) &&
            lstatSync(join(resolvedPackagePath, assetPath), {
              throwIfNoEntry: false,
            })?.isDirectory())
        ) {
          return false;
        }
      }

      return entry;
    });

    await Promise.all([written, zipArchive.finalize()]);

    await rename(temporaryZipPath, outputPath);
  } finally {
    await rm(temporaryParentPath, { recursive: true });
  }
}
