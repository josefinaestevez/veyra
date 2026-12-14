import { headers } from "next/headers";
import type { Language } from "@/lib/translations";

/** The request header the proxy sets on `/es` pages, which it rewrites to the unprefixed path. Internal, so it keeps the old name. */
export const LANGUAGE_HEADER = "x-veyra-language";

/**
 * The language for this request: Spanish on a `/es` URL (the proxy sets the
 * header), otherwise English. Neither the saved choice nor Accept-Language
 * counts here, so one URL is always one language; they only drive the proxy's
 * first-visit redirect. Makes the page dynamic.
 */
export async function getRequestLanguage(): Promise<Language> {
  return (await headers()).get(LANGUAGE_HEADER) === "es" ? "es" : "en";
}
