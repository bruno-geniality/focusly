import { z } from "zod";
import { locales } from "@/i18n/routing";

export const themes = ["light", "dark", "system"] as const;
export type Theme = (typeof themes)[number];

export const localeSchema = z.enum(locales);
export const themeSchema = z.enum(themes);
