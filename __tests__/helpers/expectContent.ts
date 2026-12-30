import fs from "node:fs";
import path from "node:path";
import { within } from "@testing-library/react";
import { expect } from "vitest";

export type TocEntry = [numbering: string, text: string, href: string];

const texts = (elements: Iterable<Element>) =>
  Array.from(elements, (element) => element.textContent);

export function expectNoError(container: HTMLElement) {
  expect(container.querySelector("#mdx-error")).toBeNull();
  expect(container.querySelector("#mdx-layout")).toBeInTheDocument();
}

/** The error is displayed in the color "--error", which is a kind of red in all themes. */
export function expectRedError(container: HTMLElement, message: string) {
  expect(container.querySelector("#mdx-layout")).toBeNull();
  expect(container.querySelector("#mdx-error")).toHaveTextContent(message);
  expect(
    container.querySelector("#mdx-error pre")?.getAttribute("style"),
  ).toMatch(/color: ?var\(--error\)/);

  const css = fs.readFileSync(
    path.join(process.cwd(), "styles", "styles.css"),
    "utf8",
  );
  const colors = [...css.matchAll(/--error: #(\w\w)(\w\w)(\w\w)/g)];

  expect(colors).toHaveLength(2); // light and dark

  for (const [color, ...channels] of colors) {
    const [red, green, blue] = channels.map((hex) => parseInt(hex, 16));

    expect(red, color).toBeGreaterThan(Math.max(green, blue));
  }
}

/** The title, the author and the reading time come from the frontmatter and the scope. */
export function expectIntro(
  container: HTMLElement,
  intro: { title: string; id: string; author: string; readingTime: string },
) {
  const heading = within(container).getByRole("heading", { level: 1 });

  expect(heading).toHaveTextContent(intro.title);
  expect(heading).toHaveAttribute("id", intro.id); // from the value of {frontmatter.title}
  expect(
    within(container).getByText(/^Read in/, { selector: "em" }),
  ).toHaveTextContent(
    `Read in ${intro.readingTime}, written by ${intro.author}`,
  );
}

/** rehype-flexible-toc: the list is displayed, and each link refers to a heading in the page. */
export function expectToc(container: HTMLElement, entries: TocEntry[]) {
  const toc = within(container)
    .getByText("TABLE OF CONTENTS")
    .closest("details")!;

  const items = Array.from(toc.querySelectorAll("li a"), (link) => [
    link.querySelector("strong")?.textContent,
    link.querySelector("strong")?.nextSibling?.textContent,
    link.getAttribute("href"),
  ]);

  expect(items).toEqual(entries);

  for (const [, text, href] of entries) {
    expect(
      container.querySelector(`:is(h2, h3, h4, h5)${href}`),
      href,
    ).toHaveTextContent(text);
  }
}

/** remark-flexible-markers */
export function expectMarkers(
  container: HTMLElement,
  markers: [color: string, text: string][],
) {
  expect(
    Array.from(container.querySelectorAll("mark.flexible-marker"), (mark) => [
      mark.className.match(/flexible-marker-(\w+)/)?.[1],
      mark.textContent,
    ]),
  ).toEqual(markers);
}

/** remark-flexible-containers: the callouts */
export function expectCallouts(
  container: HTMLElement,
  callouts: [type: string, title: string][],
) {
  const elements = Array.from(
    container.querySelectorAll('[class*="admonition-container"]'),
  );

  expect(
    elements.map(
      (element) =>
        element.querySelector('[class*="admonition-title"]')?.textContent,
    ),
  ).toEqual(callouts.map(([, title]) => title));

  callouts.forEach(([type, title], i) => {
    expect(elements[i].className, title).toContain(type);
    expect(
      elements[i].querySelector('[class*="admonition-title"] svg'),
      title,
    ).toBeInTheDocument();
    expect(
      elements[i].querySelector('[class*="admonition-content"]'),
      title,
    ).not.toBeEmptyDOMElement();
  });
}

type CodeBlock = {
  /** remark-flexible-code-titles */
  title: string | null;
  /** rehype-pre-language */
  language: string;
  /** rehype-highlight-code-lines, null when there is no line numbers */
  lines: [first: number, last: number] | null;
  highlightedLines?: number[];
};

export function expectCodeBlocks(container: HTMLElement, blocks: CodeBlock[]) {
  const actual = Array.from(container.querySelectorAll("pre"), (pre) => {
    const numbers = Array.from(
      pre.querySelectorAll(".numbered-code-line"),
      (line) => Number(line.getAttribute("data-line-number")),
    );

    // the numbers are consecutive
    expect(numbers).toEqual(numbers.map((_, i) => numbers[0] + i));

    const highlightedLines = Array.from(
      pre.querySelectorAll(".highlighted-code-line"),
      (line) => Number(line.getAttribute("data-line-number")),
    );

    return {
      title:
        pre.parentElement?.querySelector(".remark-code-title")?.textContent ??
        null,
      language: pre.querySelector(".pre-language-label")?.textContent,
      lines: numbers.length ? [numbers[0], numbers.at(-1)] : null,
      ...(highlightedLines.length && { highlightedLines }),
    };
  });

  expect(actual).toEqual(blocks);

  for (const pre of container.querySelectorAll("pre")) {
    expect(pre.querySelector("button.pre-copy-button")).toBeInTheDocument();
  }
}

/** rehype-highlight: the given token exists in a code block of the language */
export function expectHighlightedToken(
  container: HTMLElement,
  language: string,
  type: string,
  token: string,
) {
  expect(
    texts(
      container.querySelectorAll(`code.hljs.language-${language} .hljs-${type}`),
    ),
  ).toContain(token);
}

export function expectLink(container: HTMLElement, name: string, href: string) {
  expect(within(container).getByRole("link", { name })).toHaveAttribute(
    "href",
    href,
  );
}
