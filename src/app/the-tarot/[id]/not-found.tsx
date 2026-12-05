import type { Metadata } from "next";
import { CardNotFoundPage } from "@/components/cards/CardNotFoundPage";

export const metadata: Metadata = { title: "Card Not Found" };

/** Unknown card id. */
export default function CardNotFound() {
  return <CardNotFoundPage />;
}
