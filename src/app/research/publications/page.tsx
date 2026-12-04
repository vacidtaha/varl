import type { Metadata } from "next";
import PublicationsBrowser from "./browser";
import { papers } from "./papers";

export const metadata: Metadata = { title: "Publications — VARL Research" };

export default function Publications() {
  return (
    <main className="bg-white [[data-theme=dark]_&]:bg-transparent">
      <PublicationsBrowser papers={papers} />
    </main>
  );
}
