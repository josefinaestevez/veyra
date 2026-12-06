import { cookies, headers } from "next/headers";
import type { Language } from "@/lib/translations";
import { LANGUAGE_COOKIE, resolveLanguage } from "@/lib/language";

/** The language for this request: the saved choice, else the browser's. Makes the page dynamic. */
export async function getRequestLanguage(): Promise<Language> {
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  return resolveLanguage(cookieStore.get(LANGUAGE_COOKIE)?.value, headerList.get("accept-language"));
}
