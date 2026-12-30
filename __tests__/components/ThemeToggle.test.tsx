import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "next-themes";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";

import ThemeToggle from "@/components/ThemeToggle";

const toggle = (
  <ThemeProvider enableSystem={false}>
    <ThemeToggle />
  </ThemeProvider>
);

test("the button is not rendered on the server, since the theme is unknown", () => {
  expect(renderToString(toggle)).not.toContain("Theme Toggle Button");
});

test("the button toggles the theme", () => {
  // jsdom doesn't have it
  vi.stubGlobal("matchMedia", () => ({
    addListener() {},
    removeListener() {},
  }));

  render(toggle);

  const button = screen.getByRole("button", { name: "Theme Toggle Button" });

  expect(document.documentElement).toHaveAttribute("data-theme", "light");
  fireEvent.click(button);
  expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  fireEvent.click(button);
  expect(document.documentElement).toHaveAttribute("data-theme", "light");
});
