export interface NavLinkItem {
  label: string;
  href: string;
  isEmphasis?: boolean;
}

export interface MegaMenuColumn {
  heading: string;
  headingHref?: string;
  items: NavLinkItem[];
}

export interface ShopSegment {
  id: string;
  label: string;
  href: string;
  tagline: string;
  promoImage: string;
  promoTitle: string;
  promoDescription: string;
  promoHref: string;
  /** Used by Home Décor's 5-column layout or standard multi-column subcategories. */
  columns: MegaMenuColumn[];
}

/**
 * FINAL Main Segment Order inside "Shop" (Section 4 of Master Specification).
 * Corporate MUST NOT appear inside Shop.
 * Build Your Own MUST always be LAST.
 * Premium Dates MUST NEVER mention Ajwa or Medjool.
 */
export const SHOP_SEGMENTS: ShopSegment[] = [
  {
    id: "new-in",
    label: "New In",
    href: "/shop?sort=newest",
    tagline: "Fresh arrivals crafted in our Dhaka framing studio.",
    promoImage: "/images/curated/stories-of-soul.jpg",
    promoTitle: "Seasonal Frame Releases",
    promoDescription:
      "Explore our newest wooden glass prints and tailored gift boxes.",
    promoHref: "/shop?sort=newest",
    columns: [
      {
        heading: "New In",
        headingHref: "/shop?sort=newest",
        items: [
          { label: "New Arrivals", href: "/shop?sort=newest" },
          { label: "All New In", href: "/shop?sort=newest", isEmphasis: true },
        ],
      },
    ],
  },
  {
    id: "home-decor",
    label: "Home Décor",
    href: "/shop?segment=home-decor",
    tagline:
      "Hand-finished solid timber frames, sacred calligraphy & architectural gallery suites.",
    promoImage: "/images/shobdeal/cover-gallery.jpg",
    promoTitle: "Signature Gallery Walls",
    promoDescription:
      "Curated multi-frame combinations in Natural Wood, Black, White & Walnut.",
    promoHref: "/shop?category=gallery-sets",
    columns: [
      {
        heading: "Art",
        headingHref: "/shop?category=wall-art-frames",
        items: [
          { label: "Ancient", href: "/shop?segment=home-decor&sub=ancient" },
          { label: "Medieval", href: "/shop?segment=home-decor&sub=medieval" },
          { label: "Modern", href: "/shop?segment=home-decor&sub=modern" },
          { label: "Abstract", href: "/shop?segment=home-decor&sub=abstract" },
          { label: "Paintings", href: "/shop?category=wall-art-frames" },
          { label: "View All", href: "/shop?category=wall-art-frames", isEmphasis: true },
        ],
      },
      {
        heading: "Islamic",
        headingHref: "/shop?category=islamic-calligraphy",
        items: [
          { label: "Calligraphy", href: "/shop?category=islamic-calligraphy" },
          { label: "Ayat & Dua", href: "/shop?category=islamic-calligraphy&sub=ayat-dua" },
          { label: "Islamic Abstract Art", href: "/shop?category=islamic-calligraphy&sub=islamic-abstract-art" },
          { label: "View All", href: "/shop?category=islamic-calligraphy", isEmphasis: true },
        ],
      },
      {
        heading: "Personal",
        headingHref: "/shop?category=nikahnama-memory",
        items: [
          { label: "Nikah Nama", href: "/shop?category=wedding&sub=nikah-nama" },
          { label: "Kids Frames", href: "/shop?category=nikahnama-memory&sub=kids-frames" },
          { label: "Photo Frames", href: "/shop?category=nikahnama-memory&sub=photo-frames" },
          { label: "Family Frames", href: "/shop?category=nikahnama-memory&sub=family-frames" },
          { label: "Custom Frames", href: "/custom-gifting" },
          { label: "View All", href: "/shop?category=nikahnama-memory", isEmphasis: true },
        ],
      },
      {
        heading: "Space",
        headingHref: "/shop?category=gallery-sets",
        items: [
          { label: "Living Room", href: "/shop?category=gallery-sets&sub=living-room" },
          { label: "Bedroom", href: "/shop?category=gallery-sets&sub=bedroom" },
          { label: "Kids Room", href: "/shop?category=gallery-sets&sub=kids-room" },
          { label: "Frame Sets", href: "/shop?category=gallery-sets" },
          { label: "Gallery Walls", href: "/shop?category=gallery-sets&sub=gallery-walls" },
          { label: "View All", href: "/shop?category=gallery-sets", isEmphasis: true },
        ],
      },
      {
        heading: "Wooden Engraved",
        headingHref: "/shop?segment=wooden-engraved",
        items: [
          {
            label: "Monogrammed Leather & Wood Keepsakes",
            href: "/shop?segment=wooden-engraved",
          },
          { label: "Custom Engraved Commissions", href: "/custom-gifting" },
          { label: "View All", href: "/shop?segment=wooden-engraved", isEmphasis: true },
        ],
      },
    ],
  },
  {
    id: "gift-hampers",
    label: "Gift Hampers",
    href: "/shop?segment=gift-hampers",
    tagline:
      "Thoughtful satin-ribboned gift hampers curated for every milestone.",
    promoImage: "/images/shobdeal/corporate-gift-diary.jpg",
    promoTitle: "Festive & Occasion Gifting",
    promoDescription:
      "Browse seasonal collections for Ramadan, Eid, Pohela Boishakh & more.",
    promoHref: "/occasions",
    columns: [
      {
        heading: "Gift Hampers",
        headingHref: "/shop?segment=gift-hampers",
        items: [
          {
            label: "Islamic Condolence Gifts",
            href: "/shop?segment=gift-hampers&sub=condolence",
          },
          {
            label: "Wedding & Nikah Gift Hampers",
            href: "/shop?category=wedding",
          },
          {
            label: "Festive & Occasion Gifting",
            href: "/occasions",
          },
          {
            label: "Birthday Gift Hampers",
            href: "/shop?segment=gift-hampers&sub=birthday",
          },
          {
            label: "Couple & Anniversary Gifts",
            href: "/shop?segment=gift-hampers&sub=anniversary",
          },
        ],
      },
      {
        heading: "Home & Milestones",
        headingHref: "/shop?category=gift-hampers",
        items: [
          {
            label: "Aqiqah & Newborn Gifts",
            href: "/shop?segment=gift-hampers&sub=aqiqah",
          },
          {
            label: "Housewarming Hampers",
            href: "/shop?category=housewarming",
          },
          { label: "Sale", href: "/shop?sale=true" },
          {
            label: "All Gift Hampers",
            href: "/shop?category=gift-hampers",
            isEmphasis: true,
          },
        ],
      },
    ],
  },
  {
    id: "chocolates",
    label: "Chocolates & Blooms",
    href: "/shop?segment=chocolates",
    tagline:
      "Artisanal chocolate assortments, fresh floral bouquets & curated gift combos.",
    promoImage: "/images/curated/corporate-hamper.jpg",
    promoTitle: "Build Your Own Chocolate & Gift Box",
    promoDescription:
      "Pair curated chocolates and floral keepsakes with personalized ribbon sleeves and notes.",
    promoHref: "/build-your-own?tab=chocolate-box",
    columns: [
      {
        heading: "Chocolate Collection",
        headingHref: "/shop?category=chocolates",
        items: [
          {
            label: "Assorted Chocolate Boxes",
            href: "/shop?segment=chocolates&sub=assorted",
          },
          { label: "Dark Chocolate", href: "/shop?segment=chocolates&sub=dark" },
          { label: "Milk Chocolate", href: "/shop?segment=chocolates&sub=milk" },
          {
            label: "Chocolate Bars",
            href: "/shop?segment=chocolates&sub=chocolate-bars",
          },
          {
            label: "Festive Chocolates",
            href: "/shop?segment=chocolates&sub=festive-chocolates",
          },
          {
            label: "Homemade Chocolate",
            href: "/shop?segment=chocolates&sub=homemade-chocolate",
          },
          {
            label: "All Chocolates",
            href: "/shop?category=chocolates",
            isEmphasis: true,
          },
        ],
      },
      {
        heading: "Flower Collection",
        headingHref: "/shop?category=flower-collection",
        items: [
          {
            label: "Flower Bouquets",
            href: "/shop?segment=chocolates&sub=flower-bouquets",
          },
          {
            label: "Mixed Flower Bouquets",
            href: "/shop?segment=chocolates&sub=mixed-flower-bouquets",
          },
          {
            label: "Floral Arrangements",
            href: "/shop?segment=chocolates&sub=floral-arrangements",
          },
          {
            label: "Preserved Flowers",
            href: "/shop?segment=chocolates&sub=preserved-flowers",
          },
          {
            label: "All Flowers",
            href: "/shop?category=flower-collection",
            isEmphasis: true,
          },
        ],
      },
      {
        heading: "Combos & Collections",
        headingHref: "/shop?segment=chocolates",
        items: [
          {
            label: "Chocolate & Flower Combos",
            href: "/shop?segment=chocolates&sub=flowers",
          },
          {
            label: "Curated Gift Sets",
            href: "/shop?segment=chocolates&sub=curated-gift-sets",
          },
          {
            label: "Special Occasion Collections",
            href: "/shop?segment=chocolates&sub=special-occasion-collections",
          },
          {
            label: "All Collections",
            href: "/shop?segment=chocolates",
            isEmphasis: true,
          },
        ],
      },
    ],
  },
  {
    id: "pantry",
    label: "Pantry",
    href: "/shop?segment=pantry",
    tagline: "Small-batch pantry staples selected for thoughtful tables and gifts.",
    promoImage: "/images/shobdeal/custom-memory-frame.jpg",
    promoTitle: "Gourmet Pantry Hampers",
    promoDescription:
      "Combine pantry jars and seasonal selections in custom ShobDeal boxes.",
    promoHref: "/build-your-own",
    columns: [
      {
        heading: "Artisanal Staples",
        headingHref: "/shop?segment=pantry",
        items: [
          { label: "Premium Dates", href: "/shop?segment=pantry&sub=premium-dates" },
          { label: "Organic Honey", href: "/shop?segment=pantry&sub=organic-honey" },
          { label: "Dry Fruits & Nuts", href: "/shop?segment=pantry&sub=dry-fruits" },
          { label: "Signature Spices", href: "/shop?segment=pantry&sub=spices" },
        ],
      },
      {
        heading: "Beverages & Hampers",
        items: [
          { label: "Tea & Coffee", href: "/shop?segment=pantry&sub=tea-coffee" },
          { label: "Ghee & Organic Oils", href: "/shop?segment=pantry&sub=ghee-oils" },
          { label: "Gourmet Hampers", href: "/shop?category=gift-hampers" },
          { label: "All Pantry", href: "/shop?segment=pantry", isEmphasis: true },
        ],
      },
    ],
  },
  {
    id: "books",
    label: "Books",
    href: "/shop?segment=books",
    tagline: "Curated titles for personal libraries, study, and gifting.",
    promoImage: "/images/curated/islamic-calligraphy.jpg",
    promoTitle: "Book & Gift Bundles",
    promoDescription:
      "Pair hardcover reading editions with framed calligraphy or leather journals.",
    promoHref: "/build-your-own",
    columns: [
      {
        heading: "Reading & Reflection",
        headingHref: "/shop?segment=books",
        items: [
          {
            label: "Islamic Literature — Tafsir, Hadith & Seerah",
            href: "/shop?segment=books&sub=islamic-literature",
          },
          { label: "Personal Growth", href: "/shop?segment=books&sub=personal-growth" },
          {
            label: "Fiction & Bangla Literature",
            href: "/shop?segment=books&sub=fiction-bangla",
          },
          { label: "Children's Books", href: "/shop?segment=books&sub=childrens" },
          { label: "Poetry", href: "/shop?segment=books&sub=poetry" },
        ],
      },
      {
        heading: "Editions & Bundles",
        items: [
          { label: "Biography & History", href: "/shop?segment=books&sub=biography" },
          { label: "Gift Editions", href: "/shop?segment=books&sub=gift-editions" },
          { label: "Book & Gift Bundles", href: "/shop?segment=books&sub=bundles" },
          { label: "All Books", href: "/shop?segment=books", isEmphasis: true },
        ],
      },
    ],
  },
  {
    id: "sale",
    label: "Sale",
    href: "/shop?sale=true",
    tagline: "Seasonal markdowns across selected frames and gift sets.",
    promoImage: "/images/shobdeal/beyond-the-horizon.jpg",
    promoTitle: "Seasonal Offers",
    promoDescription:
      "Enjoy up to 20% off selected wooden glass frames and triptychs.",
    promoHref: "/shop?sale=true",
    columns: [
      {
        heading: "Sale",
        headingHref: "/shop?sale=true",
        items: [
          { label: "All Sale", href: "/shop?sale=true", isEmphasis: true },
          { label: "Gallery Trio Offers", href: "/shop?sale=true&category=wall-art-frames" },
          { label: "Coastal Editions", href: "/shop?sale=true&category=home-decor-frames" },
        ],
      },
    ],
  },
  {
    id: "build-your-own",
    label: "Build Your Own",
    href: "/build-your-own",
    tagline: "Design a tailored gift box, chocolate assortment, or gift card.",
    promoImage: "/images/curated/nikahnama-frame.jpg",
    promoTitle: "The Box Builder",
    promoDescription:
      "Choose your keepsake box finish, ribbon color, message card & contents.",
    promoHref: "/build-your-own",
    columns: [
      {
        heading: "Build Your Own",
        headingHref: "/build-your-own",
        items: [
          { label: "Create Your Own Gift Box", href: "/build-your-own?tab=gift-box" },
          { label: "Create Your Own Chocolate Box", href: "/build-your-own?tab=chocolate-box" },
          { label: "Gift Cards", href: "/build-your-own?tab=gift-cards" },
          { label: "All Custom Options", href: "/build-your-own", isEmphasis: true },
          { label: "Box Builder Guide", href: "/journal/gift-presentation-guide" },
        ],
      },
    ],
  },
];

/** Section 5: The Journal Mega Menu (14 Subcategories) */
export const JOURNAL_MENU_COLUMNS: MegaMenuColumn[] = [
  {
    heading: "Guides & Styling",
    headingHref: "/journal",
    items: [
      { label: "Shop the Setup", href: "/journal/shop-the-setup" },
      { label: "Frame Buying Guide", href: "/journal/frame-buying-guide" },
      { label: "Chocolate Box Guide", href: "/journal/chocolate-box-guide" },
      { label: "Pantry Guide", href: "/journal/pantry-guide" },
      { label: "Dates & Honey Guide", href: "/journal/dates-honey-guide" },
    ],
  },
  {
    heading: "Gifting & Living",
    headingHref: "/journal",
    items: [
      { label: "Gift Presentation Guide", href: "/journal/gift-presentation-guide" },
      { label: "Book Gifting Guide", href: "/journal/book-gifting-guide" },
      { label: "Customer Stories", href: "/journal/customer-stories" },
      { label: "Home Décor & Styling", href: "/journal/home-decor-styling" },
      { label: "Gifting Guides", href: "/journal?category=Gifting%20Guides" },
    ],
  },
  {
    heading: "Art, Meaning & Editions",
    headingHref: "/journal",
    items: [
      { label: "Art & Meaning", href: "/journal/art-and-meaning" },
      {
        label: "Islamic Calligraphy — Meaning & Stories",
        href: "/journal/islamic-calligraphy-meaning-stories",
      },
      { label: "The ShobDeal Catalogue", href: "/journal/shobdeal-catalogue" },
      { label: "All Articles", href: "/journal", isEmphasis: true },
    ],
  },
];

/** Section 6: Corporate Mega Menu (7 Categories — separate from Shop) */
export const CORPORATE_MENU_COLUMNS: MegaMenuColumn[] = [
  {
    heading: "Executive & Branded",
    headingHref: "/corporate",
    items: [
      { label: "Executive Leather Sets", href: "/products/executive-brand-gift-hamper" },
      { label: "Branded Drinkware", href: "/corporate#enquiry-form" },
      { label: "Bulk Gift Hampers", href: "/corporate#collection" },
      { label: "Branded Wall Frames", href: "/shop?category=wall-art-frames" },
    ],
  },
  {
    heading: "Occasions & Bespoke",
    headingHref: "/corporate",
    items: [
      { label: "Client Appreciation Gifts", href: "/corporate#occasions" },
      { label: "Seasonal Corporate Gifting", href: "/corporate#occasions" },
      { label: "Custom Gift Collections", href: "/corporate#enquiry-form" },
      { label: "Corporate Gifting Studio", href: "/corporate", isEmphasis: true },
    ],
  },
];

/** Section 4.3: Gifting Occasions under Festive & Occasion Gifting */
export interface GiftingOccasion {
  slug: string;
  name: string;
  seasonNote: string;
  description: string;
  imageUrl: string;
  href: string;
}

export const GIFTING_OCCASIONS: GiftingOccasion[] = [
  {
    slug: "ramadan",
    name: "Ramadan",
    seasonNote: "Spiritual Reflection & Hospitality",
    description:
      "Sacred calligraphy frames, pantry selections, and calm prayer-corner editions prepared for the blessed month.",
    imageUrl: "/images/shobdeal/4-qul-collection.jpg",
    href: "/shop?category=islamic-calligraphy",
  },
  {
    slug: "eid",
    name: "Eid",
    seasonNote: "Celebratory Hampers & Keepsakes",
    description:
      "Satin-ribboned gift hampers, monogrammed leather journals, and wall frames crafted for family visits and Eid mornings.",
    imageUrl: "/images/curated/corporate-hamper.jpg",
    href: "/shop?category=gift-hampers",
  },
  {
    slug: "international-womens-day",
    name: "International Women's Day",
    seasonNote: "Appreciation & Recognition",
    description:
      "Thoughtful desk journals, art frames, and personalized appreciation hampers for teams and leaders.",
    imageUrl: "/images/shobdeal/corporate-gift-diary.jpg",
    href: "/corporate",
  },
  {
    slug: "mothers-day",
    name: "Mother's Day",
    seasonNote: "Warmth & Gratitude",
    description:
      "Custom memory frames and botanical gallery editions sealed behind protective glass.",
    imageUrl: "/images/shobdeal/custom-memory-frame.jpg",
    href: "/shop?category=personalized-gifts",
  },
  {
    slug: "fathers-day",
    name: "Father's Day",
    seasonNote: "Timeless Desk & Study Pieces",
    description:
      "Walnut wood frames, monogrammed hardbound diaries, and refined study decor.",
    imageUrl: "/images/curated/islamic-calligraphy.jpg",
    href: "/shop?category=islamic-calligraphy",
  },
  {
    slug: "valentines-day",
    name: "Valentine's Day",
    seasonNote: "Meaningful Moments",
    description:
      "Curated chocolate boxes, ribboned keepsake boxes, and custom framed memories.",
    imageUrl: "/images/curated/stories-of-soul.jpg",
    href: "/build-your-own",
  },
  {
    slug: "new-year",
    name: "New Year",
    seasonNote: "Fresh Chapters & Planning",
    description:
      "Monogrammed journals, executive boxes, and living room wall refreshes to welcome the year ahead.",
    imageUrl: "/images/shobdeal/gallery-trio.jpg",
    href: "/shop?category=gallery-sets",
  },
  {
    slug: "pohela-boishakh",
    name: "Pohela Boishakh",
    seasonNote: "Heritage & Cultural Celebration",
    description:
      "Warm terracotta tones, cultural art prints, and festive hampers celebrating Bengali New Year.",
    imageUrl: "/images/shobdeal/cover-gallery.jpg",
    href: "/shop?category=wall-art-frames",
  },
  {
    slug: "other-special-days",
    name: "Other Special Days & Celebrations",
    seasonNote: "Weddings, Housewarmings & Milestones",
    description:
      "Nikahnama heirlooms, housewarming gallery sets, and custom curated gift boxes.",
    imageUrl: "/images/curated/nikahnama-frame.jpg",
    href: "/build-your-own",
  },
];
