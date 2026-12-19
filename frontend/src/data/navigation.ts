export interface NavItemLink {
  label: string;
  /** Real destination route. Omit when no corresponding collection/page exists yet. */
  href?: string;
  /** Visually distinguish collection-level View All links in italic style. */
  isViewAll?: boolean;
  /** Optional subtle note shown when href is absent. */
  note?: string;
}

export interface MegaMenuColumn {
  heading: string;
  headingHref?: string;
  items: NavItemLink[];
  /** Optional quiet editorial description shown underneath heading when items are minimal. */
  emptyNote?: string;
}

export interface MainNavCategory {
  id: string;
  label: string;
  /** Optional direct destination when clicking the main heading itself. */
  href?: string;
  /** Editorial subtitle displayed inside mega menu if helpful. */
  subtitle?: string;
  /** Grid column layout for desktop mega menu. */
  columnsLayout: "five" | "three" | "two";
  columns: MegaMenuColumn[];
  /** Optional quiet notice block for upcoming sections without dedicated catalogue items yet. */
  statusBanner?: {
    title: string;
    description: string;
    ctaLabel?: string;
    ctaHref?: string;
  };
}

export interface HeaderFilterTab {
  id: string;
  label: string;
  categorySlugs: string[];
}

/** Shared filter tabs matching the exact 6 header headings for Home & Shop filter pills. */
export const HEADER_FILTER_TABS: HeaderFilterTab[] = [
  {
    id: "home-decor",
    label: "Home Decor",
    categorySlugs: [
      "islamic-calligraphy",
      "wall-art-frames",
      "nikahnama-memory",
      "gallery-sets",
    ],
  },
  {
    id: "gift-boxes",
    label: "Gift Boxes",
    categorySlugs: ["gift-hampers", "nikahnama-memory"],
  },
  { id: "chocolate-box", label: "Chocolate Box", categorySlugs: [] },
  { id: "pantry", label: "Pantry", categorySlugs: [] },
  {
    id: "corporate-gifting",
    label: "Corporate Gifting",
    categorySlugs: ["corporate-gifting"],
  },
  { id: "the-journal", label: "The Journal", categorySlugs: [] },
];

export function filterProductsByHeaderTab<T extends { categorySlug: string }>(
  products: T[],
  tabOrSlug: string
): T[] {
  if (tabOrSlug === "all") return products;
  const tab = HEADER_FILTER_TABS.find((t) => t.id === tabOrSlug);
  if (tab) {
    return products.filter((p) => tab.categorySlugs.includes(p.categorySlug));
  }
  return products.filter((p) => p.categorySlug === tabOrSlug);
}

/**
 * Exact sequence & spelling specified for ShobDeal's main navigation.
 * Every href maps strictly to an existing route, category slug, or product slug in this project.
 * Items without a matching catalogue destination omit `href` so no broken links or fake collections are created.
 */
export const MAIN_NAV_CATEGORIES: MainNavCategory[] = [
  {
    id: "home-decor",
    label: "Home Decor",
    href: "/shop?category=wall-art-frames",
    columnsLayout: "five",
    columns: [
      {
        heading: "Art",
        headingHref: "/shop?category=wall-art-frames",
        items: [
          { label: "Ancient", note: "Soon" },
          { label: "Medieval", note: "Soon" },
          { label: "Modern", href: "/products/stories-of-the-soul-abstract-frame" },
          { label: "Abstract", href: "/products/stories-of-the-soul-abstract-frame" },
          { label: "Paintings", href: "/shop?category=wall-art-frames" },
          { label: "View All", href: "/shop?category=wall-art-frames", isViewAll: true },
        ],
      },
      {
        heading: "Islamic",
        headingHref: "/shop?category=islamic-calligraphy",
        items: [
          { label: "Calligraphy", href: "/shop?category=islamic-calligraphy" },
          { label: "Ayat & Dua", href: "/products/surah-al-kahf-architectural-frame" },
          { label: "Islamic Abstract Art", note: "Soon" },
          { label: "View All", href: "/shop?category=islamic-calligraphy", isViewAll: true },
        ],
      },
      {
        heading: "Personal",
        headingHref: "/shop?category=nikahnama-memory",
        items: [
          { label: "Nikah Nama", href: "/products/bespoke-nikahnama-heirloom-frame" },
          { label: "Kids Frames", note: "Soon" },
          { label: "Photo Frames", href: "/products/memory-keepsake-gift-frame" },
          { label: "Family Frames", note: "Soon" },
          { label: "Custom Frames", href: "/custom-gifting" },
          { label: "View All", href: "/shop?category=nikahnama-memory", isViewAll: true },
        ],
      },
      {
        heading: "Space",
        headingHref: "/shop?category=gallery-sets",
        items: [
          { label: "Living Room", href: "/products/artisan-living-room-gallery-trio" },
          { label: "Bedroom", note: "Soon" },
          { label: "Kids Room", note: "Soon" },
          { label: "Frame Sets", href: "/shop?category=gallery-sets" },
          { label: "Gallery Walls", href: "/products/signature-ten-piece-gallery-wall" },
          { label: "View All", href: "/shop?category=gallery-sets", isViewAll: true },
        ],
      },
      {
        heading: "Wooden Engraved",
        emptyNote:
          "No standalone wooden engraved frame collection is listed yet. Related monogrammed work is available below.",
        items: [
          {
            label: "Monogrammed Leather Journal & Box",
            href: "/products/custom-leather-journal-gift-set",
          },
          {
            label: "Custom Engraving Inquiry",
            href: "/custom-gifting",
          },
        ],
      },
    ],
  },
  {
    id: "gift-boxes",
    label: "Gift Boxes",
    href: "/shop?category=gift-hampers",
    columnsLayout: "three",
    columns: [
      {
        heading: "Curated Hampers",
        headingHref: "/shop?category=gift-hampers",
        items: [
          {
            label: "Monogrammed Leather Journal & Ribbon Box",
            href: "/products/custom-leather-journal-gift-set",
          },
          {
            label: "Executive Branded Corporate Hamper",
            href: "/products/executive-brand-gift-hamper",
          },
          { label: "View All", href: "/shop?category=gift-hampers", isViewAll: true },
        ],
      },
      {
        heading: "Keepsake & Heirloom",
        headingHref: "/shop?category=nikahnama-memory",
        items: [
          {
            label: "Bespoke Nikahnama Heirloom Frame",
            href: "/products/bespoke-nikahnama-heirloom-frame",
          },
          {
            label: "Custom Memory & Moment Frame",
            href: "/products/memory-keepsake-gift-frame",
          },
          { label: "View All", href: "/shop?category=nikahnama-memory", isViewAll: true },
        ],
      },
      {
        heading: "Gifting Services",
        headingHref: "/custom-gifting",
        items: [
          { label: "Bulk & Custom Gift Boxes", href: "/custom-gifting" },
          { label: "Signature Ribbon Wrapping", href: "/shop" },
        ],
      },
    ],
  },
  {
    id: "chocolate-box",
    label: "Chocolate Box",
    columnsLayout: "two",
    statusBanner: {
      title: "Chocolate Box Collection — Coming Soon",
      description:
        "No chocolate box collection is published in the current ShobDeal catalogue yet. Explore our existing gift hampers or request a custom curated box.",
      ctaLabel: "Browse Curated Hampers",
      ctaHref: "/shop?category=gift-hampers",
    },
    columns: [
      {
        heading: "Available Gift Collections",
        items: [
          { label: "Curated Hampers", href: "/shop?category=gift-hampers" },
          { label: "Corporate & Gift Boxes", href: "/shop?category=corporate-gifting" },
          { label: "View All Available", href: "/shop", isViewAll: true },
        ],
      },
      {
        heading: "Custom Curation",
        items: [
          { label: "Request a Bespoke Box", href: "/custom-gifting" },
          { label: "Track an Existing Order", href: "/track-order" },
        ],
      },
    ],
  },
  {
    id: "pantry",
    label: "Pantry",
    columnsLayout: "two",
    statusBanner: {
      title: "Pantry Collection — Coming Soon",
      description:
        "No pantry products are currently listed in the ShobDeal catalogue. You can browse available hampers or submit a custom gifting brief.",
      ctaLabel: "Explore Current Catalogue",
      ctaHref: "/shop",
    },
    columns: [
      {
        heading: "Available Collections",
        items: [
          { label: "Curated Hampers", href: "/shop?category=gift-hampers" },
          { label: "Nikahnama & Memory", href: "/shop?category=nikahnama-memory" },
          { label: "View All Available", href: "/shop", isViewAll: true },
        ],
      },
      {
        heading: "Studio Assistance",
        items: [
          { label: "Corporate & Custom Orders", href: "/custom-gifting" },
          { label: "Track Order", href: "/track-order" },
        ],
      },
    ],
  },
  {
    id: "corporate-gifting",
    label: "Corporate Gifting",
    href: "/custom-gifting",
    columnsLayout: "three",
    columns: [
      {
        heading: "Executive Editions",
        headingHref: "/shop?category=corporate-gifting",
        items: [
          {
            label: "Executive Branded Corporate Hamper",
            href: "/products/executive-brand-gift-hamper",
          },
          {
            label: "Monogrammed Leather Journal & Ribbon Box",
            href: "/products/custom-leather-journal-gift-set",
          },
          { label: "View All", href: "/shop?category=corporate-gifting", isViewAll: true },
        ],
      },
      {
        heading: "Brand Personalization",
        headingHref: "/custom-gifting",
        items: [
          { label: "Request Custom Proposal", href: "/custom-gifting" },
          { label: "Bulk Gallery Wall Suites", href: "/shop?category=gallery-sets" },
        ],
      },
      {
        heading: "Client Support",
        items: [
          { label: "Track Order", href: "/track-order" },
          { label: "Express Checkout", href: "/checkout" },
        ],
      },
    ],
  },
  {
    id: "the-journal",
    label: "The Journal",
    columnsLayout: "two",
    statusBanner: {
      title: "The Journal — Coming Soon",
      description:
        "Editorial stories, framing guides, and gifting notes are not published yet. Explore our existing collections and studio services below.",
      ctaLabel: "Visit Corporate & Custom Studio",
      ctaHref: "/custom-gifting",
    },
    columns: [
      {
        heading: "Featured Collections",
        items: [
          { label: "Islamic Calligraphy", href: "/shop?category=islamic-calligraphy" },
          { label: "Wall Art & Frames", href: "/shop?category=wall-art-frames" },
          { label: "Gallery Wall Sets", href: "/shop?category=gallery-sets" },
          { label: "View All", href: "/shop", isViewAll: true },
        ],
      },
      {
        heading: "ShobDeal Studio",
        items: [
          { label: "Bespoke & Bulk Inquiries", href: "/custom-gifting" },
          { label: "Track Your Order", href: "/track-order" },
        ],
      },
    ],
  },
];
