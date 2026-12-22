export interface JournalArticle {
  slug: string;
  title: string;
  category:
    | "Home Décor & Styling"
    | "Gifting Guides"
    | "Art & Meaning"
    | "Customer Stories";
  subcategoryLabel: string;
  date: string;
  readTime: string;
  excerpt: string;
  imageUrl: string;
  featured?: boolean;
  mostRead?: boolean;
  relatedProductSlug?: string;
  sections: {
    heading: string;
    body: string;
  }[];
}

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: "shop-the-setup",
    title: "Shop the Setup: Composing a 10-Piece Architectural Wall in Dhaka",
    category: "Home Décor & Styling",
    subcategoryLabel: "Shop the Setup",
    date: "December 2026",
    readTime: "4 min read",
    excerpt:
      "How to pair Natural Wood, Walnut, and Matte Black frames across a warm plaster wall without visual clutter.",
    imageUrl: "/images/shobdeal/cover-gallery.jpg",
    featured: true,
    mostRead: true,
    relatedProductSlug: "signature-ten-piece-gallery-wall",
    sections: [
      {
        heading: "Anchor with Proportion Before Colour",
        body: "Start by measuring roughly two-thirds of the sofa width beneath your wall. Rather than forcing identical frames into a rigid grid, mix 16×12 in and 20×16 in orientations while keeping a consistent 2.5-inch spacing margin between timber edges.",
      },
      {
        heading: "Balancing Calligraphy with Coastal & Abstract Works",
        body: "Sacred Islamic calligraphy naturally commands visual stillness. Pairing high-contrast monochrome calligraphy beside warm terracotta abstracts or tranquil seascapes lets each piece breathe while uniting the room in calm warmth.",
      },
    ],
  },
  {
    slug: "frame-buying-guide",
    title: "Frame Buying Guide: Choosing Wood Finishes & Glass Protection",
    category: "Home Décor & Styling",
    subcategoryLabel: "Frame Buying Guide",
    date: "December 2026",
    readTime: "5 min read",
    excerpt:
      "A practical reference on 12×10, 16×12, and 20×16 dimensions, solid timber finishes, and crystal glass clarity.",
    imageUrl: "/images/shobdeal/gallery-trio.jpg",
    mostRead: true,
    relatedProductSlug: "artisan-living-room-gallery-trio",
    sections: [
      {
        heading: "Selecting the Right Dimension",
        body: "12×10 in fits bedside tables, study shelves, and layered console vignettes. 16×12 in works gracefully in pairs or trios, while 20×16 in anchors living room walls and executive offices.",
      },
      {
        heading: "Natural Wood, Walnut, Black, or White",
        body: "Natural Wood softens stark white plaster walls; Walnut introduces rich depth beside linen upholstery; Matte Black sharpens modern monochrome calligraphy; Crisp White creates gallery-grade lightness.",
      },
    ],
  },
  {
    slug: "islamic-calligraphy-meaning-stories",
    title: "Islamic Calligraphy — Meaning & Quiet Sanctuary in Modern Homes",
    category: "Art & Meaning",
    subcategoryLabel: "Islamic Calligraphy — Meaning & Stories",
    date: "November 2026",
    readTime: "6 min read",
    excerpt:
      "The spiritual resonance of the 4 Qul Surahs and Surah Al-Kahf rendered with restrained architectural typography.",
    imageUrl: "/images/shobdeal/4-qul-collection.jpg",
    mostRead: true,
    relatedProductSlug: "4-qul-sacred-calligraphy-set",
    sections: [
      {
        heading: "Protection, Remembrance & Daily Stillness",
        body: "The 4 Qul collection brings together Al-Kafirun, Al-Ikhlas, Al-Falaq, and An-Nas in four balanced compositions—reminding the household of sincerity, refuge, and tawakkul every day.",
      },
      {
        heading: "Archival Craftsmanship",
        body: "Each edition is printed on 260gsm matte archival stock so letterforms remain crisp under natural daylight without harsh glare.",
      },
    ],
  },
  {
    slug: "gift-presentation-guide",
    title: "The Art of Presentation: Ribbons, Handwritten Cards & Keepsake Boxes",
    category: "Gifting Guides",
    subcategoryLabel: "Gift Presentation Guide",
    date: "November 2026",
    readTime: "4 min read",
    excerpt:
      "Why the tactile moment of untying a matte ribbon box leaves an impression long after the occasion passes.",
    imageUrl: "/images/curated/corporate-hamper.jpg",
    relatedProductSlug: "executive-brand-gift-hamper",
    sections: [
      {
        heading: "Understated Restraint Over Flashy Packaging",
        body: "We pair Chalk Ivory tissue lining, Heritage Teal or Soft Black rigid boxes, and grosgrain ribbon so every parcel feels intentional from the first touch.",
      },
      {
        heading: "Thoughtful Price-Free Delivery",
        body: "When gifting directly to a recipient's home or office, enabling our price-free packing slip and adding a personal note keeps the focus entirely on your sentiment.",
      },
    ],
  },
  {
    slug: "art-and-meaning",
    title: "Art & Meaning: Why Calm Monochrome Spaces Age Gracefully",
    category: "Art & Meaning",
    subcategoryLabel: "Art & Meaning",
    date: "October 2026",
    readTime: "4 min read",
    excerpt:
      "Exploring textured abstraction, maritime horizons, and why understated artwork outlasts seasonal trends.",
    imageUrl: "/images/curated/stories-of-soul.jpg",
    relatedProductSlug: "stories-of-the-soul-abstract-frame",
    sections: [
      {
        heading: "Visual Breathing Room",
        body: "In bustling cities like Dhaka, home interiors serve as a quiet refuge. Restrained earth tones and crisp gallery matting soothe visual noise rather than competing for attention.",
      },
    ],
  },
  {
    slug: "chocolate-box-guide",
    title: "Chocolate Box Guide: Pairing Assortments with Occasion & Ribbon",
    category: "Gifting Guides",
    subcategoryLabel: "Chocolate Box Guide",
    date: "October 2026",
    readTime: "3 min read",
    excerpt:
      "How to build balanced dark and milk chocolate gifting boxes for family milestones and corporate appreciation.",
    imageUrl: "/images/shobdeal/corporate-gift-diary.jpg",
    relatedProductSlug: "custom-leather-journal-gift-set",
    sections: [
      {
        heading: "Selecting Box Sizes & Personal Notes",
        body: "Pair curated assortment boxes with handwritten message cards and ribbon finishes tailored to the recipient's occasion.",
      },
    ],
  },
  {
    slug: "pantry-guide",
    title: "Pantry Guide: Thoughtful Table Staples for Housewarmings & Eid",
    category: "Gifting Guides",
    subcategoryLabel: "Pantry Guide",
    date: "October 2026",
    readTime: "4 min read",
    excerpt:
      "Composing pantry gift hampers with organic honey, dry fruits, signature spices, and artisanal tea.",
    imageUrl: "/images/shobdeal/beyond-the-horizon.jpg",
    relatedProductSlug: "beyond-the-horizon-coastal-frame",
    sections: [
      {
        heading: "A Gift Every Household Enjoys",
        body: "Pantry hampers unite daily hospitality with thoughtful presentation—ideal for housewarmings, Ramadan, and family gatherings.",
      },
    ],
  },
  {
    slug: "dates-honey-guide",
    title: "Dates & Honey Guide: Traditional Hospitality in Modern Packaging",
    category: "Gifting Guides",
    subcategoryLabel: "Dates & Honey Guide",
    date: "September 2026",
    readTime: "3 min read",
    excerpt:
      "Selecting Premium Dates and raw organic honey for seasonal gifting boxes.",
    imageUrl: "/images/curated/islamic-calligraphy.jpg",
    sections: [
      {
        heading: "Rooted in Warmth & Generosity",
        body: "Combining Premium Dates and pure honey inside structured rigid boxes elevates timeless hospitality into a refined keepsake gift.",
      },
    ],
  },
  {
    slug: "book-gifting-guide",
    title: "Book Gifting Guide: Pairing Meaningful Reads with Keepsake Frames",
    category: "Gifting Guides",
    subcategoryLabel: "Book Gifting Guide",
    date: "September 2026",
    readTime: "4 min read",
    excerpt:
      "Curating Islamic literature, personal growth, Bangla fiction, and poetry with custom bookmarks and diaries.",
    imageUrl: "/images/curated/nikahnama-frame.jpg",
    relatedProductSlug: "bespoke-nikahnama-heirloom-frame",
    sections: [
      {
        heading: "Gifts That Stay on the Bedside Table",
        body: "Whether gifting Tafsir & Seerah volumes or Bangla literary classics, pairing a book with a monogrammed journal makes reading deeply personal.",
      },
    ],
  },
  {
    slug: "home-decor-styling",
    title: "Home Décor & Styling: Lighting Your Gallery Wall Naturally",
    category: "Home Décor & Styling",
    subcategoryLabel: "Home Décor & Styling",
    date: "September 2026",
    readTime: "4 min read",
    excerpt:
      "Placement tips for minimizing window glare on glass frames while highlighting wood grain.",
    imageUrl: "/images/shobdeal/custom-memory-frame.jpg",
    relatedProductSlug: "memory-keepsake-gift-frame",
    sections: [
      {
        heading: "Working with Daylight & Warm Sconces",
        body: "Position protective glass frames perpendicular to tall windows and pair with warm 2700K–3000K picture lights for serene evening depth.",
      },
    ],
  },
  {
    slug: "customer-stories",
    title: "Customer Stories: Inside Homes & Offices Styled with ShobDeal",
    category: "Customer Stories",
    subcategoryLabel: "Customer Stories",
    date: "August 2026",
    readTime: "5 min read",
    excerpt:
      "Notes from Dhaka and Chattogram households on living with our 4 Qul editions, Nikahnamas, and corporate boxes.",
    imageUrl: "/images/shobdeal/cover-gallery.jpg",
    sections: [
      {
        heading: "From Banani Apartments to Corporate Summits",
        body: "Our clients share how framed memories and personalized satin gift boxes marked weddings, new homes, and team milestones across Bangladesh.",
      },
    ],
  },
  {
    slug: "shobdeal-catalogue",
    title: "The ShobDeal Catalogue: Architectural Frames & Bespoke Editions",
    category: "Art & Meaning",
    subcategoryLabel: "The ShobDeal Catalogue",
    date: "August 2026",
    readTime: "3 min read",
    excerpt:
      "An overview of our core frame dimensions, solid wood moldings, custom Nikahnamas, and corporate hampers.",
    imageUrl: "/images/shobdeal/4-qul-collection.jpg",
    relatedProductSlug: "4-qul-sacred-calligraphy-set",
    sections: [
      {
        heading: "Every Dimension, Tailored to Your Wall",
        body: "Standard sizes span 12×10 in, 16×12 in, and 20×16 in, with custom measurements available directly through our studio desk.",
      },
    ],
  },
];
