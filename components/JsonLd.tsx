import { getContent } from "@/content";
import {
  githubUrl,
  instagramUrl,
  linkedinUrl,
  siteUrl,
} from "@/content/shared";

// Data terstruktur (schema.org) agar mesin pencari dan AI tahu siapa pemilik situs ini.
// Hanya memuat data yang sudah publik di situs; tanpa email, telepon, atau alamat rumah.
export async function JsonLd() {
  const { site, lang } = await getContent();

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: site.name,
        url: siteUrl,
        inLanguage: lang,
      },
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: site.name,
        url: siteUrl,
        description: site.description,
        jobTitle: "Freelance Web & App Developer",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Yogyakarta",
          addressCountry: "ID",
        },
        sameAs: [githubUrl, linkedinUrl, instagramUrl],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // `<` di-escape agar teks apa pun tidak bisa menutup tag script (panduan docs Next.js).
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
