import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/shared";

// Bahasa: "/" = Indonesia, "/en" = Inggris. Tambah di sini bila ada bahasa baru
// (selaras dengan generateStaticParams di app/[[...lang]]/layout.tsx).
export default function sitemap(): MetadataRoute.Sitemap {
  const id = siteUrl;
  const en = `${siteUrl}/en`;
  const languages = { id, en, "x-default": id };

  return [
    { url: id, alternates: { languages } },
    { url: en, alternates: { languages } },
  ];
}
