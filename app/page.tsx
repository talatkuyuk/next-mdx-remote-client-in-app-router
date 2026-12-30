import type { Metadata } from "next";

import { getVersions } from "@/utils/versions";
import PackageVersions from "@/components/PackageVersions";
import VisitGithub from "@/components/VisitGithub";

export const metadata: Metadata = {
  title: "Ipikuka Blog Main Page",
};

export default async function Home() {
  return (
    <main style={{ display: "grid", justifyItems: "center" }}>
      <p style={{ marginBottom: "0", textAlign: "center" }}>
        This is a <strong>blog application</strong> using{" "}
        <strong>next-mdx-remote-client</strong> in{" "}
        <code>Next.js app router</code>.
      </p>
      <VisitGithub style={{ marginTop: "0" }} />
      <div className="next-mdx-remote-client">next-mdx-remote-client</div>

      <PackageVersions versions={getVersions()} />

      <p style={{ marginBottom: "0", textAlign: "center" }}>
        It is a wrapper of the <code>@mdx-js/mdx</code> in order to load MDX
        content.
      </p>
      <p style={{ marginTop: "0", textAlign: "center" }}>
        You can reach <code>next-mdx-remote-client</code> on{" "}
        <a
          href="https://www.npmjs.com/package/next-mdx-remote-client"
          target="_blank"
        >
          npm
        </a>{" "}
        or the repository on{" "}
        <a
          href="https://github.com/ipikuka/next-mdx-remote-client"
          target="_blank"
        >
          github
        </a>
        .
      </p>
    </main>
  );
}
