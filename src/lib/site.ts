export const SITE_CONFIG = {
  brandName: "Zinnorraa",
  tagline: "Warm, sculptural jewellery crafted to be lived in.",
  description:
    "Discover Zinnorraa — curated minimal and festive jewellery handcrafted in warm gold tones. Shop necklaces, earrings, rings, and bracelets with effortless WhatsApp ordering.",
  instagramHandle: "@zinnorraa._",
  email: "zinnorafinejewels@gmail.com",
  instagramUrl:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://instagram.com/zinnorraa._",
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/+$/, ""),
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(
    /\D/g,
    ""
  ),
} as const;
