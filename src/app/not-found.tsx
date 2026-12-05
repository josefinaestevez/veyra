import type { Metadata } from "next";
import { NotFoundPage } from "@/components/NotFoundPage";

export const metadata: Metadata = { title: "Page Not Found" };

/** Unknown URLs, and any notFound() without a closer not-found page. */
export default function NotFound() {
  return <NotFoundPage />;
}
