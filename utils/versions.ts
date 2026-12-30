import fs from "fs";
import path from "path";

export type Versions = {
  nmrc: string;
  next: string;
  react: string;
};

const getVersion = (packageName: string): string => {
  const packagePath = path.join(
    process.cwd(),
    "node_modules",
    packageName,
    "package.json"
  );

  return JSON.parse(fs.readFileSync(packagePath, "utf8")).version;
};

/**
 * get the versions of the installed packages
 */
export const getVersions = (): Versions => ({
  nmrc: getVersion("next-mdx-remote-client"),
  next: getVersion("next"),
  react: getVersion("react"),
});
