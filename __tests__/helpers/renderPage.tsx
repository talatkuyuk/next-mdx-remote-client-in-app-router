import { act, render } from "@testing-library/react";
import { cloneElement, isValidElement, type ReactNode } from "react";

import { TransitionProvider } from "@/contexts/TransitionProvider";

const isAsync = (type: unknown): type is (props: object) => Promise<ReactNode> =>
  typeof type === "function" && type.constructor.name === "AsyncFunction";

/**
 * Replaces the async server components in the tree with their results.
 *
 * Next.js 14 has its own canary version of React rendering them in the app router,
 * but the client renderer of React 18, used by "@testing-library/react", can't do it.
 */
async function resolveAsync(node: ReactNode): Promise<ReactNode> {
  if (Array.isArray(node)) return Promise.all(node.map(resolveAsync));

  if (!isValidElement<{ children?: ReactNode }>(node)) return node;

  if (isAsync(node.type)) return resolveAsync(await node.type(node.props));

  const { children } = node.props;

  if (Array.isArray(children)) {
    return cloneElement(node, {}, ...(await Promise.all(children.map(resolveAsync))));
  }

  return isValidElement(children)
    ? cloneElement(node, {}, await resolveAsync(children))
    : node;
}

/** Renders the result of a page, and returns the container. */
export async function renderPage(page: ReactNode | Promise<ReactNode>) {
  const content = await resolveAsync(await page);
  let container!: HTMLElement;

  // async act waits for the lazy loaded components (next/dynamic) as well
  await act(async () => {
    ({ container } = render(<TransitionProvider>{content}</TransitionProvider>));
  });

  return container;
}
