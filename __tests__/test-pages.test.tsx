import { screen } from "@testing-library/react";
import { NextRequest } from "next/server";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { GET } from "@/app/api/mdx-content/route";
import TestPages from "@/app/test-pages/page";
import Basic from "@/app/test-pages/test-basic/page";
import BasicEvaluate from "@/app/test-pages/test-basic/evaluate/page";
import Dynamic from "@/app/test-pages/test-dynamic/page";
import DynamicEvaluate from "@/app/test-pages/test-dynamic/evaluate/page";
import ErrorPage from "@/app/test-pages/test-error/page";
import ErrorEvaluate from "@/app/test-pages/test-error/evaluate/page";
import Import from "@/app/test-pages/test-import/page";
import ImportEvaluate from "@/app/test-pages/test-import/evaluate/page";
import Markdown from "@/app/test-pages/test-markdown/page";
import MarkdownEvaluate from "@/app/test-pages/test-markdown/evaluate/page";
import Provider from "@/app/test-pages/test-provider/page";
import ProviderEvaluate from "@/app/test-pages/test-provider/evaluate/page";
import Toc from "@/app/test-pages/test-toc/page";
import TocEvaluate from "@/app/test-pages/test-toc/evaluate/page";

import { expectIntro, expectRedError } from "./helpers/expectContent";
import {
  expectActiveExports,
  expectComponents,
  expectContext,
  expectDocument,
  expectHello,
  expectMarkdown,
  expectNoBar,
  expectTestToc,
  SYNTAX_ERROR,
} from "./helpers/expectTestPage";
import { renderPage } from "./helpers/renderPage";

vi.mock("next/navigation", () => ({ useRouter: () => ({}) })); // for the custom Link

// the middleware sets the header
vi.mock("next/headers", () => ({
  headers: () => new Headers({ "x-origin": "http://localhost:3000" }),
}));

type Page = () => Promise<ReactNode>;

/** the page with "MDXRemote", and its equivalent with "evaluate" */
const both = (
  MDXRemote: Page,
  evaluate: Page,
): [name: string, Page: Page][] => [
  ["MDXRemote", MDXRemote],
  ["evaluate", evaluate],
];

test("/test-pages lists the pages", async () => {
  await renderPage(TestPages());

  expect(screen.getByText("Welcome to test pages")).toBeInTheDocument();
  expect(
    Array.from(
      document.querySelectorAll("ul.test-pages a"),
      (link) => `${link.textContent}: ${link.getAttribute("href")}`,
    ),
  ).toEqual([
    "MDXRemote: /test-pages/test-basic",
    "evaluate: /test-pages/test-basic/evaluate",
    "MDXRemote: /test-pages/test-import",
    "evaluate: /test-pages/test-import/evaluate",
    "MDXRemote: /test-pages/test-provider",
    "evaluate: /test-pages/test-provider/evaluate",
    "MDXRemote: /test-pages/test-error",
    "evaluate: /test-pages/test-error/evaluate",
    "MDXRemote: /test-pages/test-toc",
    "evaluate: /test-pages/test-toc/evaluate",
    "MDXRemote: /test-pages/test-markdown",
    "evaluate: /test-pages/test-markdown/evaluate",
    "MDXRemote: /test-pages/test-dynamic?slug=test-toc-mdx",
    "evaluate: /test-pages/test-dynamic/evaluate?slug=test-toc-mdx",
  ]);
});

describe.each(both(Basic, BasicEvaluate))("test-basic, %s", (_, Page) => {
  test("the content is rendered without the imported component", async () => {
    const container = await renderPage(Page());

    expectDocument(container);
    expectIntro(container, {
      title: "Test MDX with Disabling Imports/Exports",
      id: "test-mdx-with-disabling-importsexports",
      author: "foofoo",
      readingTime: "4 min read",
    });
    expectHello(container);
    expectNoBar(container);
    await expectComponents(container);
  });
});

describe.each(both(Import, ImportEvaluate))("test-import, %s", (_, Page) => {
  test("the imported component is rendered", async () => {
    const container = await renderPage(Page());

    expectDocument(container);
    expect(container.querySelector(".bar-content")).toHaveTextContent(
      "Imports work, so I am able to say HELLO from imported <Bar /> component.",
    );
    await expectComponents(container);
  });
});

describe.each(both(Provider, ProviderEvaluate))(
  "test-provider, %s",
  (_, Page) => {
    test("the context is consumed, but MDXProvider is effectless", async () => {
      const container = await renderPage(Page());

      expectDocument(container);
      expectIntro(container, {
        title: "Test MDX with Context Consumer",
        id: "test-mdx-with-context-consumer",
        author: "barbar",
        readingTime: "5 min read",
      });
      expectContext(container);
      expectActiveExports(container);
      expect(container.querySelector(".outer-content")).toBeNull();
      await expectComponents(container);
    });
  },
);

describe.each(both(ErrorPage, ErrorEvaluate))("test-error, %s", (_, Page) => {
  test("the error is displayed in red", async () => {
    expectRedError(await renderPage(Page()), SYNTAX_ERROR);
  });
});

describe.each(both(Toc, TocEvaluate))("test-toc, %s", (_, Page) => {
  test("the table of contents is rendered", async () => {
    const container = await renderPage(Page());

    expectDocument(container);
    expectTestToc(container);
    expectActiveExports(container);
    await expectComponents(container);
  });
});

describe.each(both(Markdown, MarkdownEvaluate))(
  "test-markdown, %s",
  (_, Page) => {
    test("the content is treated as markdown", async () => {
      const container = await renderPage(Page());

      expectDocument(container);
      expectMarkdown(container);
    });
  },
);

describe.each([
  ["MDXRemote", Dynamic],
  ["evaluate", DynamicEvaluate],
])("test-dynamic, %s", (_, Page) => {
  const fetchMock = vi.fn(async (url: string) => GET(new NextRequest(url)));

  beforeEach(() => {
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock); // calls the route handler directly
  });

  test("the content coming from the API is rendered", async () => {
    const container = await renderPage(
      Page({ searchParams: Promise.resolve({ slug: "test-toc-mdx" }) }),
    );

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      "http://localhost:3000/api/mdx-content?slug=test-toc-mdx",
    );
    expectDocument(container);
    expectIntro(container, {
      title: "Test MDX with Table Of Contents",
      id: "test-mdx-with-table-of-contents",
      author: "toctoc",
      readingTime: "5 min read",
    });
    expectTestToc(container);
  });

  test.each([
    [{}, "Provide a slug for an article in search params"],
    [{ slug: "unknown-mdx" }, "The source file could not found"],
  ])("an error is displayed for the params %o", async (searchParams, error) => {
    const page = Page({ searchParams: Promise.resolve(searchParams) });

    expectRedError(await renderPage(page), error);
  });
});
