"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";

import styles from "./ThemeToggle.module.css";

const subscribe = () => () => {};

const ThemeToggle = () => {
  // the theme is known only on the client, it is false on the server and during the hydration
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const { theme, setTheme } = useTheme();

  const toggleCurrentTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  if (!mounted) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={toggleCurrentTheme}
      className={styles.themeToggle}
      aria-label={"Theme Toggle Button"}
    >
      <MoonIcon className={styles.light} height="20" />
      <SunIcon className={styles.dark} height="20" />
    </button>
  );
};

export default ThemeToggle;
