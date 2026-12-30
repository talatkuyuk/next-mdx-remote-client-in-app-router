import type { Root } from "hast";
import { unified, type Plugin } from "unified";
import { withExpressionValues } from "unified-mdx-expression-values";
import type { VFile } from "vfile";

/**
 * Wraps a rehype plugin, so it sees the values of the expressions in the headings,
 * like "# {frontmatter.title}", instead of the code of the expressions.
 *
 * "next-mdx-remote-client" puts the frontmatter into "vfile.data.matter". The values in
 * the "scope" are not known here. After "next-mdx-remote-client" v3.1, "getSourceContext"
 * can be used in place of this function, which knows the scope as well.
 */
export function withFrontmatterValues<Options>(
  plugin: Plugin<[Options?], Root>
): Plugin<[Options?], Root> {
  return (options) => async (tree: Root, file: VFile) => {
    const wrapped = withExpressionValues(plugin, () => ({
      frontmatter: file.data.matter,
    }));

    await unified().use(wrapped, options).run(tree, file);
  };
}
