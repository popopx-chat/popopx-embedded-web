import type { Locale, SiteContent } from "./types";
import { siteEn } from "./site-en";
import { siteZh } from "./site-zh";
import { docsEn } from "./docs-en";
import { docsZh } from "./docs-zh";

export const siteContent: Record<Locale, SiteContent> = {
  en: { ...siteEn, docs: { ...siteEn.docs, chapters: docsEn } },
  zh: { ...siteZh, docs: { ...siteZh.docs, chapters: docsZh } },
};

export type { Locale, SiteContent };
