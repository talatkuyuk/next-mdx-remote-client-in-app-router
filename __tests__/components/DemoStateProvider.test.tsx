import { act, render } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import DemoStateProvider from "@/contexts/DemoStateProvider";
import ContextConsumer from "@/mdxComponents/ContextConsumer";

afterEach(() => {
  vi.useRealTimers();
});

test("the counter counts down from 10, and the demo ends", async () => {
  vi.useFakeTimers();

  const { container } = render(
    <DemoStateProvider>
      <ContextConsumer />
    </DemoStateProvider>,
  );

  expect(container).toHaveTextContent('Context Consumer: "demo started" 10');

  for (let i = 0; i < 9; i++) {
    await act(() => vi.advanceTimersByTimeAsync(1000));
  }

  expect(container).toHaveTextContent('Context Consumer: "demo started" 1');

  await act(() => vi.advanceTimersByTimeAsync(1000));

  expect(container).toHaveTextContent(/^Context Consumer: "demo ended"$/);
  expect(vi.getTimerCount()).toBe(0); // stopped
});
