import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import Articles from "@/app/articles/page";
import Post, {
  generateMetadata,
  generateStaticParams,
} from "@/app/articles/[slug]/page";

import {
  expectCallouts,
  expectCodeBlocks,
  expectHighlightedToken,
  expectIntro,
  expectLink,
  expectMarkers,
  expectNoError,
  expectRedError,
  expectToc,
} from "./helpers/expectContent";
import { renderPage } from "./helpers/renderPage";

vi.mock("next/navigation", () => ({ useRouter: () => ({}) })); // for the custom Link

const renderArticles = () => renderPage(Articles());
const renderArticle = (slug: string) =>
  renderPage(Post({ params: Promise.resolve({ slug }) }));

test("the article pages are generated with their titles", async () => {
  const params = await generateStaticParams();
  const metadata = await Promise.all(
    params.map((params) =>
      generateMetadata({ params: Promise.resolve(params) }),
    ),
  );

  expect(params.map(({ slug }, i) => [slug, metadata[i].title])).toEqual([
    ["article-about-nextjs-mdx", "An Introduction to Next.js"],
    [
      "article-next-mdx-remote-client-mdx",
      "How to use next-mdx-remote-client for dynamic MDX contents",
    ],
    ["article-with-error-mdx", "An Article with a MDX Syntax Error"],
  ]);
});

test("/articles lists the articles", async () => {
  const container = await renderArticles();

  expect(screen.getByText("Welcome to articles")).toBeInTheDocument();
  expect(
    Array.from(container.querySelectorAll("ul.articles > li"), (item) => ({
      title: item.querySelector("a")?.textContent,
      href: item.querySelector("a")?.getAttribute("href"),
      author: item.querySelector("p strong")?.textContent,
    })),
  ).toEqual([
    {
      title: "An Introduction to Next.js",
      href: "/articles/article-about-nextjs-mdx",
      author: "chatGPT",
    },
    {
      title: "How to use next-mdx-remote-client for dynamic MDX contents",
      href: "/articles/article-next-mdx-remote-client-mdx",
      author: "chatGPT",
    },
    {
      title: "An Article with a MDX Syntax Error",
      href: "/articles/article-with-error-mdx",
      author: "handmade",
    },
  ]);
  expect(
    screen.getByText("I put a MDX syntax error intentionally in the article."),
  ).toBeInTheDocument();
});

test("/articles/article-about-nextjs-mdx", async () => {
  const container = await renderArticle("article-about-nextjs-mdx");

  expectNoError(container);
  expectIntro(container, {
    title: "An Introduction to Next.js",
    id: "an-introduction-to-nextjs",
    author: "chatGPT",
    readingTime: "6 min read",
  });

  expectToc(container, [
    ["1.", "Key Features of Next.js", "#key-features-of-nextjs"],
    ["1.1.", "Server-Side Rendering (SSR)", "#server-side-rendering-ssr"],
    ["1.2.", "Static Site Generation (SSG)", "#static-site-generation-ssg"],
    ["1.3.", "API Routes", "#api-routes"],
    ["1.4.", "File-based Routing", "#file-based-routing"],
    ["2.", "Setting Up a Next.js Project", "#setting-up-a-nextjs-project"],
    ["3.", "Building Components", "#building-components"],
    ["4.", "Styling in Next.js", "#styling-in-nextjs"],
    ["4.1.", "CSS Modules", "#css-modules"],
    ["4.2.", "Styled JSX", "#styled-jsx"],
    ["5.", "Deployment", "#deployment"],
    ["6.", "Conclusion", "#conclusion"],
    ["7.", "Resources", "#resources"],
  ]);

  expectCodeBlocks(container, [
    { title: null, language: "jsx", lines: [1, 13] },
    { title: null, language: "jsx", lines: [1, 13] },
    { title: "pages/api/hello.js", language: "javascript", lines: [1, 3] },
    { title: "pages/index.jsx", language: "jsx", lines: [1, 5] },
    { title: null, language: "bash", lines: null }, // noLineNumbers
    { title: "components/MyComponent.jsx", language: "jsx", lines: [1, 5] },
    { title: "pages/index.jsx", language: "jsx", lines: [1, 12] },
    { title: "styles/Home.module.css", language: "jsx", lines: [51, 54] }, // showLineNumbers=51
    { title: "pages/index.jsx", language: "jsx", lines: [1, 11] },
    { title: "pages/index.jsx", language: "jsx", lines: [1, 14] },
  ]);
  expectHighlightedToken(container, "jsx", "keyword", "export");
  expectHighlightedToken(container, "javascript", "string", "'Hello World'");

  expectCallouts(container, [["tip", "Pro Tip"]]);

  // the ordered list
  expect(
    Array.from(
      container.querySelectorAll("ol > li"),
      (item) => item.textContent,
    ),
  ).toEqual([
    "Push your code to GitHub, GitLab, or Bitbucket.",
    "Sign in to Vercel and import your project.",
    "Follow the prompts to deploy.",
  ]);

  expectLink(container, "Next.js Documentation", "https://nextjs.org/docs");
  expectLink(container, "Vercel Platform", "https://vercel.com");
});

test("/articles/article-next-mdx-remote-client-mdx", async () => {
  const container = await renderArticle("article-next-mdx-remote-client-mdx");

  expectNoError(container);
  expectIntro(container, {
    title: "How to use next-mdx-remote-client for dynamic MDX contents",
    id: "how-to-use-next-mdx-remote-client-for-dynamic-mdx-contents",
    author: "chatGPT",
    readingTime: "5 min read",
  });

  expectToc(container, [
    ["1.", "Installation", "#installation"],
    ["2.", "Usage", "#usage"],
    ["2.1.", "Basic Setup", "#basic-setup"],
    [
      "2.2.",
      "Fetching and Serializing MDX Content in API",
      "#fetching-and-serializing-mdx-content-in-api",
    ],
    ["3.", "Features", "#features"],
    ["3.1.", "Render MDX content", "#render-mdx-content"],
    ["3.2.", "Custom Components", "#custom-components"],
    ["3.3.", "Easy Integration", "#easy-integration"],
    ["3.4.", "Vfile Data into Scope", "#vfile-data-into-scope"],
    ["3.5.", "Internal Error Handling", "#internal-error-handling"],
    ["4.", "Conclusion", "#conclusion"],
  ]);

  expectMarkers(container, [
    ["red", "render MDX content"],
    ["red", "fetch and serialize MDX content"],
  ]);

  expectCallouts(container, [
    ["tip", "Dynamic MDX Contents"],
    ["warning", "Warning"], // the default title
  ]);

  expectCodeBlocks(container, [
    { title: null, language: "bash", lines: null }, // noLineNumbers
    {
      title: "pages/demo.tsx",
      language: "typescript",
      lines: [1, 33],
      highlightedLines: [7, 9, 10, 11, 12, 13, 14, 15, 16, 17],
    },
    { title: "pages/api/mdx-content.js", language: "javascript", lines: [1, 22] },
  ]);
  expectHighlightedToken(container, "bash", "comment", "# with npm");
  expectHighlightedToken(container, "typescript", "keyword", "import");
  expectHighlightedToken(container, "typescript", "string", "'react'");

  expectLink(
    container,
    "documentation",
    "https://github.com/ipikuka/next-mdx-remote-client",
  );
});

test("/articles/article-with-error-mdx: the error is displayed in red", async () => {
  const container = await renderArticle("article-with-error-mdx");

  expectRedError(
    container,
    "[next-mdx-remote-client] error compiling MDX: Expected a closing tag for `<Bar>`",
  );
});
