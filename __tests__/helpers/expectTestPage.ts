import { act, fireEvent, within } from "@testing-library/react";
import { expect } from "vitest";

import {
  expectCodeBlocks,
  expectHighlightedToken,
  expectLink,
  expectNoError,
  expectToc,
  type TocEntry,
} from "./expectContent";

export const TOC: TocEntry[] = [
  ["1.", "Section 1", "#section-1"],
  ["1.1.", "Heading For Components", "#heading-for-components"],
  ["1.2.", "Heading For Plugins", "#heading-for-plugins"],
  ["1.2.1.", "SubHeading For Flexible Markers", "#subheading-for-flexible-markers"],
  ["1.2.2.", "SubHeading For Emojies", "#subheading-for-emojies"],
  ["1.2.3.", "SubHeading For Flexible Paragraphs", "#subheading-for-flexible-paragraphs"],
  ["1.2.4.", "SubHeading For Flexible Containers", "#subheading-for-flexible-containers"],
  ["1.3.", "Heading For Code Highlighting", "#heading-for-code-highlighting"],
  ["2.", "Section 2", "#section-2"],
  ["2.1.", "Heading For GFM", "#heading-for-gfm"],
  ["2.2.", "Heading For Miscellenous", "#heading-for-miscellenous"],
  ["2.2.1.", "SubHeading for Lists", "#subheading-for-lists"],
  ["2.2.2.", "SubHeading For Escapes", "#subheading-for-escapes"],
  ["2.2.3.", "SubHeading For Centering", "#subheading-for-centering"],
  ["2.2.4.", "SubHeading For Blockquates", "#subheading-for-blockquates"],
];

/** The headings in the callouts are not in the list. */
export const expectTestToc = (container: HTMLElement) =>
  expectToc(container, TOC);

/** The document is rendered to its end, with the effects of the main plugins. */
export function expectDocument(container: HTMLElement) {
  expectNoError(container);

  for (const color of ["yellow", "red", "green", "blue"]) {
    expect(
      within(container).getByText(color).closest("mark"),
      color,
    ).toHaveTextContent(`text with ${color} phrase`);
  }

  expectCodeBlocks(container, [
    {
      title: "demo.ts",
      language: "typescript",
      lines: [1, 4],
      highlightedLines: [3],
    },
    { title: "page.tsx", language: "diff", lines: [1, 3] },
  ]);
  expectHighlightedToken(container, "typescript", "keyword", "const");
  expectLink(container, "www.example.com", "http://www.example.com");
  expect(within(container).getByRole("table")).toBeInTheDocument();
  expect(
    within(container).getByRole("heading", {
      name: "SubHeading For Blockquates",
    }),
  ).toBeInTheDocument();
}

/** The components passed to the content are rendered, and they are interactive. */
export async function expectComponents(container: HTMLElement) {
  // it is loaded lazily (next/dynamic)
  await within(container).findByText("I am a dynamic component");

  const button = container.querySelector(".counter-button")!;

  expect(button).toHaveTextContent("Count: 0");
  await act(async () => {
    fireEvent.click(button);
  });
  expect(button).toHaveTextContent("Count: 1");
}

export function expectHello(container: HTMLElement) {
  expect(container.querySelector(".hello-content")).toHaveTextContent(
    "Hello props in scope is working",
  );
}

export function expectNoBar(container: HTMLElement) {
  expect(container.querySelector(".bar-content")).toBeNull();
}

export function expectContext(container: HTMLElement) {
  expect(container.querySelector(".demo-context")).toHaveTextContent(
    'Context Consumer: "demo started" 10',
  );
}

export function expectActiveExports(container: HTMLElement) {
  expect(
    within(container).getByText("export statements are active"),
  ).toBeInTheDocument();
}

/** Javascript expressions are just text, and React components are stripped out. */
export function expectMarkdown(container: HTMLElement) {
  expect(
    within(container).getByRole("heading", { level: 1 }),
  ).toHaveTextContent("{frontmatter.title}");
  expect(
    within(container).getByText(/^import Bar from/),
  ).toBeInTheDocument();
  expect(
    container.querySelector(
      ".hello-content, .counter-button, .dynamic-content, .bar-content",
    ),
  ).toBeNull();

  // the html elements are kept
  expect(container.querySelectorAll("div.note")).toHaveLength(4);
}

export const SYNTAX_ERROR =
  "[next-mdx-remote-client] error compiling MDX: Expected a closing tag for `<GITHUB_USER>`";
