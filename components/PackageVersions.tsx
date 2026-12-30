import type { Versions } from "@/utils/versions";

type Props = {
  versions: Versions;
};

const PackageVersions = ({ versions }: Props) => {
  return (
    <p style={{ margin: "1.5rem 0", textAlign: "center" }}>
      <code>next-mdx-remote-client {versions.nmrc}</code> ·{" "}
      <code>next {versions.next}</code> · <code>react {versions.react}</code>
    </p>
  );
};

export default PackageVersions;
