import { type PluggableList } from "unified";
import {
  withExpressionValues,
  type GetContext,
} from "unified-mdx-expression-values";
import { nodeTypes } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import remarkEmoji from "remark-emoji";
import remarkFlexibleMarkers from "remark-flexible-markers";
import remarkFlexibleCodeTitles from "remark-flexible-code-titles";
import remarkFlexibleContainers, {
  type FlexibleContainerOptions,
} from "remark-flexible-containers";
import remarkFlexibleParagraphs from "remark-flexible-paragraphs";
import remarkInsert from "remark-ins";
import rehypeRaw from "rehype-raw";
import rehypeCodeMeta from "rehype-code-meta";
import rehypeHighlight from "rehype-highlight";
import rehypeHighlightLines from "rehype-highlight-code-lines";
import rehypeFlexibleSlug from "rehype-flexible-slug";
import rehypeFlexibleToc from "rehype-flexible-toc";
import rehypePreLanguage from "rehype-pre-language";
import rehypeImageToolkit from "rehype-image-toolkit";
import recmaMdxEscapeMissingComponents from "recma-mdx-escape-missing-components";
import recmaMdxChangeProps from "recma-mdx-change-props";
import recmaMdxImportReact from "recma-mdx-import-react";

import { toTitleCase } from ".";
import { html } from "./rehype-handlers";

// the values of the expressions in the headings, like "# {frontmatter.title}"
// it is called with the vfile as well, in which the frontmatter is "data.matter"
const getSourceContext: GetContext = ({ data }) =>
  data && "matter" in data ? { frontmatter: data.matter } : undefined;

const remarkPlugins: PluggableList = [
  remarkGfm,
  remarkInsert,
  remarkFlexibleMarkers, // order of plugins matters
  remarkEmoji,
  remarkFlexibleParagraphs,
  [
    remarkFlexibleContainers,
    {
      title: () => null,
      containerTagName: "admonition",
      containerProperties: (type, title) => {
        return {
          ["data-type"]: type?.toLowerCase(),
          ["data-title"]: title ?? toTitleCase(type),
        };
      },
    } as FlexibleContainerOptions,
  ],
  remarkFlexibleCodeTitles,
];

const rehypePlugins: PluggableList = [
  rehypeCodeMeta,
  [rehypeRaw, { passThrough: nodeTypes }], // to allow HTML elements in "md" format, "passThrough" is for "mdx" works as well
  rehypeHighlight,
  [rehypeHighlightLines, { showLineNumbers: true }],
  // "keepExpressionsAsText" is for the expressions whose value can't be found
  [
    withExpressionValues(rehypeFlexibleSlug, getSourceContext),
    { keepExpressionsAsText: true },
  ],
  // reads the ids, so it is after the slug plugin
  [
    withExpressionValues(rehypeFlexibleToc, getSourceContext),
    { keepExpressionsAsText: true },
  ],
  rehypePreLanguage,
  rehypeImageToolkit,
];

const recmaPlugins: PluggableList = [
  [
    recmaMdxEscapeMissingComponents,
    ["Bar", "Toc", "ContextConsumer", "ComponentFromOuterProvider"],
  ],
  recmaMdxChangeProps,
  recmaMdxImportReact,
];

export const plugins = {
  remarkPlugins,
  rehypePlugins,
  recmaPlugins,
};

export const remarkRehypeOptions = { handlers: { html } };
