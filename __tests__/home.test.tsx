import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import Home from "@/app/page";
import packageJson from "@/package.json";

import { expectLink } from "./helpers/expectContent";
import { renderPage } from "./helpers/renderPage";

test("/ page renders", async () => {
  const container = await renderPage(Home());

  expect(screen.getByRole("main")).toHaveTextContent(
    "This is a blog application using next-mdx-remote-client in Next.js app router.",
  );
  expectLink(
    container,
    "npm",
    "https://www.npmjs.com/package/next-mdx-remote-client",
  );
  expectLink(
    container,
    "github",
    "https://github.com/ipikuka/next-mdx-remote-client",
  );
  expectLink(
    container,
    "source code",
    "https://github.com/talatkuyuk/next-mdx-remote-client-in-app-router",
  );

  const { dependencies } = packageJson;
  const versions = [...container.querySelectorAll("p > code")]
    .map((code) => code.textContent!.split(" "))
    .filter(([name]) => name in dependencies)
    .filter(([, version]) => version);

  expect(versions.map(([name]) => name)).toEqual([
    "next-mdx-remote-client",
    "next",
    "react",
  ]);
  versions.forEach(([name, version]) => {
    const range = dependencies[name as keyof typeof dependencies];

    // the major version is the same, like "^16.5.3" and "16.6.0"
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(version.split(".")[0]).toBe(range.replace("^", "").split(".")[0]);
  });
});
