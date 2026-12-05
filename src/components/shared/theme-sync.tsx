"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

/** Applies the theme saved on the account, so it follows the user across devices. */
export function ThemeSync({ theme }: { theme: string }) {
  const { setTheme } = useTheme();
  useEffect(() => {
    setTheme(theme);
  }, [theme, setTheme]);
  return null;
}
