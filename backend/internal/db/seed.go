package db

import (
	"encoding/json"
	"fmt"

	"golang.org/x/crypto/bcrypt"
	"shobdeal-backend/internal/config"
	"shobdeal-backend/internal/models"
)

func Seed(conn *DB, cfg config.Config) error {
	// 1. Admin user
	var adminCount int
	if err := conn.QueryRow(`SELECT COUNT(*) FROM admin_users`).Scan(&adminCount); err != nil {
		return err
	}
	if adminCount == 0 {
		hash, err := bcrypt.GenerateFromPassword([]byte(cfg.AdminPass), bcrypt.DefaultCost)
		if err != nil {
			return err
		}
		_, err = conn.Exec(
			`INSERT INTO admin_users (email, password_hash, name, role) VALUES (?, ?, ?, ?)`,
			cfg.AdminEmail, string(hash), "ShobDeal Studio Admin", "owner",
		)
		if err != nil {
			return fmt.Errorf("seed admin: %w", err)
		}
	}

	// 2. Store settings
	var settingsCount int
	if err := conn.QueryRow(`SELECT COUNT(*) FROM store_settings`).Scan(&settingsCount); err != nil {
		return err
	}
	if settingsCount == 0 {
		_, err := conn.Exec(`
			INSERT INTO store_settings (
				id, brand_name, announcement_text, promo_strip_text,
				whatsapp_number, support_email, store_address,
				dhaka_shipping_fee, outside_shipping_fee, gift_wrap_fee
			) VALUES (1, ?, ?, ?, ?, ?, ?, 100, 150, 60)
		`,
			"ShobDeal",
			"Curated Wall Frames, Islamic Calligraphy & Bespoke Corporate Gifting · Nationwide Cash on Delivery",
			"Bespoke Sizing & Brand Personalization Available for Bulk Corporate Orders →",
			"+8801339612617",
			"info.shobdeal@gmail.com",
			"South Banasree, Block-G, Dhaka 1219, Bangladesh",
		)
		if err != nil {
			return fmt.Errorf("seed settings: %w", err)
		}
	}

	// 3. Categories
	var catCount int
	if err := conn.QueryRow(`SELECT COUNT(*) FROM categories`).Scan(&catCount); err != nil {
		return err
	}
	if catCount == 0 {
		cats := []models.Category{
			{Name: "Wedding", Slug: "wedding", Description: "Bespoke Nikahnama heirloom frames and wedding keepsake gifts crafted in Dhaka.", ImageURL: "/images/curated/nikahnama-frame.jpg", SortOrder: 1},
			{Name: "Islamic Gifts", Slug: "islamic-gifts", Description: "Sacred Quranic calligraphy frames, 4 Qul editions, and meaningful Islamic gifts.", ImageURL: "/images/shobdeal/4-qul-collection.jpg", SortOrder: 2},
			{Name: "Curated Hampers", Slug: "gift-hampers", Description: "Thoughtful satin-ribboned gift hampers ready for Eid, weddings, and housewarmings.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 3},
			{Name: "Home Décor & Frames", Slug: "home-decor-frames", Description: "Museum-grade prints and architectural gallery frames in four solid wood finishes.", ImageURL: "/images/shobdeal/beyond-the-horizon.jpg", SortOrder: 4},
			{Name: "Personalized Gifts", Slug: "personalized-gifts", Description: "Custom memory photo frames, name engravings, and personalized keepsakes.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 5},
			{Name: "Housewarming", Slug: "housewarming", Description: "Coordinated multi-frame gallery trios and interior gifts for new homes.", ImageURL: "/images/shobdeal/gallery-trio.jpg", SortOrder: 6},
		}
		for _, c := range cats {
			_, err := conn.Exec(
				`INSERT INTO categories (name, slug, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?)`,
				c.Name, c.Slug, c.Description, c.ImageURL, c.SortOrder,
			)
			if err != nil {
				return fmt.Errorf("seed category %s: %w", c.Slug, err)
			}
		}
	}

	// 4. Products
	var prodCount int
	if err := conn.QueryRow(`SELECT COUNT(*) FROM products`).Scan(&prodCount); err != nil {
		return err
	}
	if prodCount == 0 {
		products := []models.Product{
			{
				Title:          "4 Qul Sacred Calligraphy Collection",
				Slug:           "4-qul-sacred-calligraphy-set",
				SKU:            "SD-ISL-001",
				CategorySlug:   "islamic-calligraphy",
				Subtitle:       "4-Piece Archival Wood & Glass Frame Suite",
				Description:    "More than wall decor, the 4 Qul Collection is a serene architectural reminder of faith, protection, and quiet sanctuary. Printed on museum-grade 260gsm matte archival stock, sealed behind scratch-resistant crystal glass inside hand-finished solid wood frames.",
				BasePrice:      2950,
				CompareAtPrice: 3600,
				Badge:          "Best Seller",
				Images:         []string{"/images/shobdeal/4-qul-collection.jpg", "/images/curated/islamic-calligraphy.jpg", "/images/shobdeal/cover-gallery.jpg"},
				Finishes:       []string{"Natural Wood", "Black", "White", "Walnut"},
				Sizes: []models.SizeOption{
					{Label: "12×10 in (Set of 4)", Price: 2950},
					{Label: "16×12 in (Set of 4)", Price: 4250},
					{Label: "20×16 in (Set of 4)", Price: 5800},
				},
				Specs:          []string{"4 coordinated frames included", "Protective crystal-clear glass front", "260gsm fade-resistant archival fine art print", "Precision-mitered solid timber molding", "Ready-to-hang concealed brass wall mounts"},
				Stock:          32,
				IsFeatured:     true,
				IsCustomizable: true,
				IsActive:       true,
			},
			{
				Title:          "Beyond the Horizon Coastal Frame",
				Slug:           "beyond-the-horizon-coastal-frame",
				SKU:            "SD-ART-004",
				CategorySlug:   "wall-art-frames",
				Subtitle:       "Minimalist Seascape Print · Protective Glass",
				Description:    "Inspired by tranquil maritime horizons, Beyond the Horizon pairs soft oceanic blues with crisp gallery matting. Engineered with seasoned wood molding and distortion-free glass for living rooms, studies, and executive spaces.",
				BasePrice:      1350,
				CompareAtPrice: 1650,
				Badge:          "Sale",
				Images:         []string{"/images/shobdeal/beyond-the-horizon.jpg", "/images/shobdeal/cover-gallery.jpg"},
				Finishes:       []string{"Natural Wood", "Black", "White", "Walnut"},
				Sizes: []models.SizeOption{
					{Label: "12×10 in", Price: 1350},
					{Label: "16×12 in", Price: 1850},
					{Label: "20×16 in", Price: 2550},
				},
				Specs:          []string{"High-definition pigment ink print", "Crystal-clear protective glass", "Choice of 4 signature wood finishes", "Moisture-sealed MDF backing board"},
				Stock:          45,
				IsFeatured:     true,
				IsCustomizable: true,
				IsActive:       true,
			},
			{
				Title:          "Stories of the Soul Abstract Edition",
				Slug:           "stories-of-the-soul-abstract-frame",
				SKU:            "SD-ART-009",
				CategorySlug:   "wall-art-frames",
				Subtitle:       "Monochrome & Warm Terracotta Gallery Piece",
				Description:    "A study in contrast and calm. Stories of the Soul blends high-contrast charcoal strokes with warm clay-terracotta geometry—crafted to anchor contemporary monochromatic interiors with understated depth.",
				BasePrice:      1450,
				CompareAtPrice: 1750,
				Badge:          "New Arrival",
				Images:         []string{"/images/curated/stories-of-soul.jpg", "/images/shobdeal/cover-gallery.jpg"},
				Finishes:       []string{"Black", "Walnut", "Natural Wood", "White"},
				Sizes: []models.SizeOption{
					{Label: "12×10 in", Price: 1450},
					{Label: "16×12 in", Price: 1990},
					{Label: "20×16 in", Price: 2750},
				},
				Specs:          []string{"Museum-grade matte cotton texture", "Anti-glare protective glass option", "Hand-finished matte hardwood frame", "Custom dimensions available on request"},
				Stock:          28,
				IsFeatured:     true,
				IsCustomizable: true,
				IsActive:       true,
			},
			{
				Title:          "Bespoke Nikahnama Heirloom Frame",
				Slug:           "bespoke-nikahnama-heirloom-frame",
				SKU:            "SD-NIK-012",
				CategorySlug:   "nikahnama-memory",
				Subtitle:       "Personalized Wedding Keepsake & Calligraphy",
				Description:    "Preserve one of life's most sacred covenants as a timeless heirloom. Each Nikahnama frame is custom-typeset with bride and groom names, Nikah date, floral gold-foil border accents, and enclosed behind crystal glass in your choice of solid timber.",
				BasePrice:      2400,
				CompareAtPrice: 2850,
				Badge:          "Customizable",
				Images:         []string{"/images/curated/nikahnama-frame.jpg", "/images/shobdeal/custom-memory-frame.jpg"},
				Finishes:       []string{"Walnut", "Natural Wood", "White", "Black"},
				Sizes: []models.SizeOption{
					{Label: "16×12 in (Standard)", Price: 2400},
					{Label: "20×16 in (Grand)", Price: 3200},
				},
				Specs:          []string{"Includes personalized digital proof before print", "Custom Arabic & English calligraphy layout", "Acid-free conservation mount", "Signature ShobDeal ribbon gift box included"},
				Stock:          19,
				IsFeatured:     true,
				IsCustomizable: true,
				IsActive:       true,
			},
			{
				Title:          "Executive Branded Corporate Hamper",
				Slug:           "executive-brand-gift-hamper",
				SKU:            "SD-CRP-021",
				CategorySlug:   "corporate-gifting",
				Subtitle:       "Custom Debossed Leather Journal, Brass Pen & Desk Box",
				Description:    "Designed for leadership gifting, client onboarding, and milestone appreciation. Housed in our signature deep forest-slate and matte black rigid box with satin ribbon, featuring a custom-monogrammed vegan leather notebook, weighted brass pen, and ceramic vessel.",
				BasePrice:      3250,
				CompareAtPrice: 3800,
				Badge:          "Corporate Favorite",
				Images:         []string{"/images/curated/corporate-hamper.jpg", "/images/shobdeal/corporate-gift-diary.jpg"},
				Finishes:       []string{"Forest Teal Box", "Matte Black Box"},
				Sizes: []models.SizeOption{
					{Label: "Single Executive Box", Price: 3250},
					{Label: "10+ Corporate Tier (Per Unit)", Price: 2790},
					{Label: "50+ Enterprise Tier (Per Unit)", Price: 2450},
				},
				Specs:          []string{"Custom company logo debossing or UV print", "Satin-ribbon rigid presentation box", "200-page ivory stitched leatherette journal", "Personalized recipient thank-you card"},
				Stock:          60,
				IsFeatured:     true,
				IsCustomizable: true,
				IsActive:       true,
			},
			{
				Title:          "Artisan Living Room Gallery Trio",
				Slug:           "artisan-living-room-gallery-trio",
				SKU:            "SD-GAL-015",
				CategorySlug:   "gallery-sets",
				Subtitle:       "3-Frame Curated Landscape & Botanical Suite",
				Description:    "Effortlessly elevate an empty living room or hallway wall with a pre-balanced triptych. Curated to sit in perfect proportion above sofas and consoles, complete with hanging spacing guide and solid wood frames.",
				BasePrice:      3450,
				CompareAtPrice: 4200,
				Badge:          "Sale",
				Images:         []string{"/images/shobdeal/gallery-trio.jpg", "/images/shobdeal/cover-gallery.jpg"},
				Finishes:       []string{"Natural Wood", "Walnut", "Black", "White"},
				Sizes: []models.SizeOption{
					{Label: "3× 12×10 in Trio", Price: 3450},
					{Label: "3× 16×12 in Trio", Price: 4650},
					{Label: "3× 20×16 in Statement", Price: 6200},
				},
				Specs:          []string{"3 matched hardwood glass frames", "Includes wall-mounting alignment template", "Fade-proof UV archival inks", "Individually corner-protected packaging"},
				Stock:          22,
				IsFeatured:     true,
				IsCustomizable: false,
				IsActive:       true,
			},
			{
				Title:          "Surah Al-Kahf Architectural Frame",
				Slug:           "surah-al-kahf-architectural-frame",
				SKU:            "SD-ISL-007",
				CategorySlug:   "islamic-calligraphy",
				Subtitle:       "Modern Minimalist Ivory & Charcoal Calligraphy",
				Description:    "Clean contemporary Arabic typography paired with English translation subtlety. Designed for modern prayer corners, study desks, and refined Muslim homes seeking calm visual clarity.",
				BasePrice:      1750,
				CompareAtPrice: 2100,
				Badge:          "",
				Images:         []string{"/images/curated/islamic-calligraphy.jpg", "/images/shobdeal/4-qul-collection.jpg"},
				Finishes:       []string{"Natural Wood", "Black", "Walnut", "White"},
				Sizes: []models.SizeOption{
					{Label: "12×10 in", Price: 1750},
					{Label: "16×12 in", Price: 2350},
					{Label: "20×16 in", Price: 3150},
				},
				Specs:          []string{"Crisp vector calligraphy on cotton rag finish", "2mm protective clear glass", "Hand-sanded timber frame", "Gift-ready matte sleeve packaging"},
				Stock:          30,
				IsFeatured:     false,
				IsCustomizable: true,
				IsActive:       true,
			},
			{
				Title:          "Custom Memory & Moment Frame",
				Slug:           "memory-keepsake-gift-frame",
				SKU:            "SD-MEM-018",
				CategorySlug:   "nikahnama-memory",
				Subtitle:       "Personalized Photo, Quote & Milestone Edition",
				Description:    "Turn cherished photographs, meaningful dates, or favorite verses into tactile, glass-protected art. Thoughtfully crafted for anniversaries, birthdays, graduations, and heartfelt surprises.",
				BasePrice:      1290,
				CompareAtPrice: 1550,
				Badge:          "Gift Pick",
				Images:         []string{"/images/shobdeal/custom-memory-frame.jpg", "/images/curated/nikahnama-frame.jpg"},
				Finishes:       []string{"Natural Wood", "Black", "White", "Walnut"},
				Sizes: []models.SizeOption{
					{Label: "12×10 in", Price: 1290},
					{Label: "16×12 in", Price: 1790},
					{Label: "20×16 in", Price: 2450},
				},
				Specs:          []string{"Send your photo & caption after checkout or via WhatsApp", "Free color-grading & layout preview", "Protective glass front", "Optional satin gift wrap & custom note card"},
				Stock:          50,
				IsFeatured:     false,
				IsCustomizable: true,
				IsActive:       true,
			},
			{
				Title:          "Signature 10-Piece Gallery Wall Suite",
				Slug:           "signature-ten-piece-gallery-wall",
				SKU:            "SD-GAL-030",
				CategorySlug:   "gallery-sets",
				Subtitle:       "Complete Living Space Architectural Curation",
				Description:    "Our flagship full-wall curation seen in the ShobDeal Living Showcase. Combines sacred calligraphy, architectural abstracts, botanical studies, and coastal tones across 10 coordinated hardwood glass frames.",
				BasePrice:      9800,
				CompareAtPrice: 11500,
				Badge:          "Limited Edition",
				Images:         []string{"/images/shobdeal/cover-gallery.jpg", "/images/shobdeal/gallery-trio.jpg"},
				Finishes:       []string{"Natural Wood & Walnut Mix", "All Matte Black", "All Natural Oak"},
				Sizes: []models.SizeOption{
					{Label: "Full 10-Frame Suite (Mixed Sizes)", Price: 9800},
					{Label: "Grand 10-Frame Suite (Oversized)", Price: 12900},
				},
				Specs:          []string{"10 museum-framed pieces ready to install", "Complimentary Dhaka white-glove installation guide", "Mixed archival dimensions for studio balance", "Save 15% over individual frame pricing"},
				Stock:          8,
				IsFeatured:     true,
				IsCustomizable: true,
				IsActive:       true,
			},
			{
				Title:          "Monogrammed Leather Journal & Ribbon Box",
				Slug:           "custom-leather-journal-gift-set",
				SKU:            "SD-HMP-025",
				CategorySlug:   "gift-hampers",
				Subtitle:       "Engraved Diary Set in Signature ShobDeal Wrap",
				Description:    "A tactile everyday gift for writers, founders, and thoughtful recipients. Includes a fine-grain faux leather hardbound journal with custom name engraving inside a satin-tied ShobDeal collector's box.",
				BasePrice:      1650,
				CompareAtPrice: 1950,
				Badge:          "Sale",
				Images:         []string{"/images/shobdeal/corporate-gift-diary.jpg", "/images/curated/corporate-hamper.jpg"},
				Finishes:       []string{"Forest Teal & Black", "Warm Espresso & Kraft"},
				Sizes: []models.SizeOption{
					{Label: "A5 Journal + Box", Price: 1650},
					{Label: "A5 Journal + Pen + Box", Price: 2150},
				},
				Specs:          []string{"Precision laser-engraved name or monogram", "100gsm fountain-pen-friendly cream paper", "Signature satin ribbon gift presentation", "Bulk corporate branding available"},
				Stock:          40,
				IsFeatured:     false,
				IsCustomizable: true,
				IsActive:       true,
			},
		}

		for _, p := range products {
			imgs, _ := json.Marshal(p.Images)
			finishes, _ := json.Marshal(p.Finishes)
			sizes, _ := json.Marshal(p.Sizes)
			specs, _ := json.Marshal(p.Specs)

			_, err := conn.Exec(`
				INSERT INTO products (
					title, slug, sku, category_slug, subtitle, description,
					base_price, compare_at_price, badge,
					images_json, finishes_json, sizes_json, specs_json,
					stock, is_featured, is_customizable, is_active
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			`,
				p.Title, p.Slug, p.SKU, p.CategorySlug, p.Subtitle, p.Description,
				p.BasePrice, p.CompareAtPrice, p.Badge,
				string(imgs), string(finishes), string(sizes), string(specs),
				p.Stock, boolToInt(p.IsFeatured), boolToInt(p.IsCustomizable), boolToInt(p.IsActive),
			)
			if err != nil {
				return fmt.Errorf("seed product %s: %w", p.Slug, err)
			}
		}
	}

	// 5. Sample Orders (so admin panel has realistic live orders immediately)
	var orderCount int
	if err := conn.QueryRow(`SELECT COUNT(*) FROM orders`).Scan(&orderCount); err != nil {
		return err
	}
	if orderCount == 0 {
		type seedOrder struct {
			code, name, phone, email, addr, city, zone, pay string
			isGift, hidePrice                               bool
			wrap, occasion, msg, status                     string
			sub, wrapFee, ship, total                       int
			itemSlug, itemTitle, itemImg, finish, size      string
			unitPrice, qty                                  int
		}
		demoOrders := []seedOrder{
			{
				code: "SD-2612-1042", name: "Tahmidul Islam", phone: "01712345678", email: "tahmid@example.com",
				addr: "House 14, Road 6, Banani", city: "Dhaka", zone: "inside_dhaka", pay: "bkash",
				isGift: true, hidePrice: true, wrap: "Forest Green", occasion: "Nikah",
				msg: "Barakallahu lakuma — wishing you a lifetime of barakah & warmth.", status: "confirmed",
				sub: 2400, wrapFee: 60, ship: 100, total: 2560,
				itemSlug: "bespoke-nikahnama-heirloom-frame", itemTitle: "Bespoke Nikahnama Heirloom Frame",
				itemImg: "/images/curated/nikahnama-frame.jpg", finish: "Walnut", size: "16×12 in (Standard)",
				unitPrice: 2400, qty: 1,
			},
			{
				code: "SD-2612-1043", name: "Nusrat Jahan", phone: "01819876543", email: "nusrat@example.com",
				addr: "Apt 5B, Dhanmondi 27", city: "Dhaka", zone: "inside_dhaka", pay: "cod",
				isGift: false, hidePrice: false, wrap: "", occasion: "", msg: "", status: "crafting",
				sub: 2950, wrapFee: 0, ship: 100, total: 3050,
				itemSlug: "4-qul-sacred-calligraphy-set", itemTitle: "4 Qul Sacred Calligraphy Collection",
				itemImg: "/images/shobdeal/4-qul-collection.jpg", finish: "Black", size: "12×10 in (Set of 4)",
				unitPrice: 2950, qty: 1,
			},
			{
				code: "SD-2612-1044", name: "Ariful Haque", phone: "01911223344", email: "arif@apexcorp.bd",
				addr: "Level 8, Gulshan Avenue", city: "Dhaka", zone: "inside_dhaka", pay: "bkash",
				isGift: true, hidePrice: true, wrap: "Matte Black", occasion: "Corporate",
				msg: "Thank you for an extraordinary year of partnership.", status: "delivered",
				sub: 16250, wrapFee: 60, ship: 100, total: 16410,
				itemSlug: "executive-brand-gift-hamper", itemTitle: "Executive Branded Corporate Hamper",
				itemImg: "/images/curated/corporate-hamper.jpg", finish: "Forest Teal Box", size: "Single Executive Box",
				unitPrice: 3250, qty: 5,
			},
			{
				code: "SD-2612-1045", name: "Farhana Rahman", phone: "01677554433", email: "farhana@example.com",
				addr: "12 CDA Avenue, Nasirabad", city: "Chattogram", zone: "outside_dhaka", pay: "cod",
				isGift: true, hidePrice: false, wrap: "Khaki Linen", occasion: "Housewarming",
				msg: "Warmest wishes for your new home!", status: "pending",
				sub: 3450, wrapFee: 60, ship: 150, total: 3660,
				itemSlug: "artisan-living-room-gallery-trio", itemTitle: "Artisan Living Room Gallery Trio",
				itemImg: "/images/shobdeal/gallery-trio.jpg", finish: "Natural Wood", size: "3× 12×10 in Trio",
				unitPrice: 3450, qty: 1,
			},
		}

		for _, o := range demoOrders {
			orderID, err := conn.InsertID(`
				INSERT INTO orders (
					order_code, customer_name, customer_phone, customer_email,
					address, city, delivery_zone, payment_method,
					is_gift, gift_wrap_color, gift_occasion, gift_message, hide_price,
					subtotal, gift_wrap_fee, shipping_fee, total, status
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			`,
				o.code, o.name, o.phone, o.email,
				o.addr, o.city, o.zone, o.pay,
				boolToInt(o.isGift), o.wrap, o.occasion, o.msg, boolToInt(o.hidePrice),
				o.sub, o.wrapFee, o.ship, o.total, o.status,
			)
			if err != nil {
				return fmt.Errorf("seed order %s: %w", o.code, err)
			}
			_, err = conn.Exec(`
				INSERT INTO order_items (
					order_id, product_id, product_slug, title, image_url,
					finish, size_label, unit_price, quantity, custom_note
				) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, '')
			`, orderID, o.itemSlug, o.itemTitle, o.itemImg, o.finish, o.size, o.unitPrice, o.qty)
			if err != nil {
				return fmt.Errorf("seed order item %s: %w", o.code, err)
			}
		}
	}

	// 6. Sample Corporate/Custom Inquiries
	var inqCount int
	if err := conn.QueryRow(`SELECT COUNT(*) FROM custom_inquiries`).Scan(&inqCount); err != nil {
		return err
	}
	if inqCount == 0 {
		_, err := conn.Exec(`
			INSERT INTO custom_inquiries (name, company, phone, email, inquiry_type, quantity, budget_range, details, status)
			VALUES
			('Sadia Karim', 'Northbridge Tech BD', '01755889900', 'sadia@northbridge.bd', 'Corporate Gifting', '75 Boxes', 'BDT 1,50,000 - 2,20,000', 'Looking for debossed matte black leather diaries + branded coasters in forest teal gift boxes for Q1 client summit.', 'in_review'),
			('Mehedi Hasan', 'Personal Commission', '01844221100', 'mehedi@gmail.com', 'Custom Wall Gallery', '6 Frames', 'BDT 12,000 - 18,000', 'Custom 24x18 walnut frames for Surah Al-Mulk calligraphy and family gallery wall in Uttara.', 'new')
		`)
		if err != nil {
			return fmt.Errorf("seed inquiries: %w", err)
		}
	}

	if err := EnsureFrontendTaxonomy(conn); err != nil {
		return err
	}
	return EnsureJournalArticles(conn)
}

// EnsureFrontendTaxonomy guarantees every category and subcategory shown on the
// storefront exists in the backend/admin database without overwriting user edits.
func EnsureFrontendTaxonomy(conn *DB) error {
	taxonomy := []models.Category{
		// Main Categories (including Home Page 6 + MegaMenu segments)
		{Name: "Wedding", Slug: "wedding", ParentSlug: "", Description: "Bespoke Nikahnama heirloom frames and wedding keepsake gifts crafted in Dhaka.", ImageURL: "/images/curated/nikahnama-frame.jpg", SortOrder: 1},
		{Name: "Islamic Gifts", Slug: "islamic-gifts", ParentSlug: "", Description: "Sacred Quranic calligraphy frames, 4 Qul editions, and meaningful Islamic gifts.", ImageURL: "/images/shobdeal/4-qul-collection.jpg", SortOrder: 2},
		{Name: "Curated Hampers", Slug: "gift-hampers", ParentSlug: "", Description: "Thoughtful satin-ribboned gift hampers ready for Eid, weddings, and housewarmings.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 3},
		{Name: "Home Décor & Frames", Slug: "home-decor-frames", ParentSlug: "", Description: "Museum-grade prints and architectural gallery frames in four solid wood finishes.", ImageURL: "/images/shobdeal/beyond-the-horizon.jpg", SortOrder: 4},
		{Name: "Personalized Gifts", Slug: "personalized-gifts", ParentSlug: "", Description: "Custom memory photo frames, name engravings, and personalized keepsakes.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 5},
		{Name: "Housewarming", Slug: "housewarming", ParentSlug: "", Description: "Coordinated multi-frame gallery trios and interior gifts for new homes.", ImageURL: "/images/shobdeal/gallery-trio.jpg", SortOrder: 6},
		{Name: "Chocolates", Slug: "chocolates", ParentSlug: "", Description: "Artisanal chocolate assortments crafted for gifting.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 7},
		{Name: "Pantry", Slug: "pantry", ParentSlug: "", Description: "Small-batch pantry staples selected for thoughtful tables and gifts.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 8},
		{Name: "Books", Slug: "books", ParentSlug: "", Description: "Curated titles for personal libraries, study, and gifting.", ImageURL: "/images/curated/islamic-calligraphy.jpg", SortOrder: 9},
		{Name: "Wooden Engraved", Slug: "wooden-engraved", ParentSlug: "", Description: "Custom engraved wood keepsakes and monogrammed leather gift sets.", ImageURL: "/images/shobdeal/corporate-gift-diary.jpg", SortOrder: 10},
		{Name: "Corporate & Gift Boxes", Slug: "corporate-gifting", ParentSlug: "", Description: "Branded leather journals, executive gift boxes & personalized corporate suites.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 11},

		// Home Décor & Frames -> Art & Space Sub-Categories
		{Name: "Ancient", Slug: "ancient", ParentSlug: "home-decor-frames", Description: "Classical and heritage art prints framed in solid wood.", ImageURL: "/images/shobdeal/cover-gallery.jpg", SortOrder: 101},
		{Name: "Medieval", Slug: "medieval", ParentSlug: "home-decor-frames", Description: "Archival historical motifs and geometric studies.", ImageURL: "/images/shobdeal/cover-gallery.jpg", SortOrder: 102},
		{Name: "Modern", Slug: "modern", ParentSlug: "home-decor-frames", Description: "Clean contemporary interior artwork behind crystal glass.", ImageURL: "/images/curated/stories-of-soul.jpg", SortOrder: 103},
		{Name: "Abstract", Slug: "abstract", ParentSlug: "home-decor-frames", Description: "Warm terracotta and monochrome abstract editions.", ImageURL: "/images/curated/stories-of-soul.jpg", SortOrder: 104},
		{Name: "Paintings", Slug: "paintings", ParentSlug: "home-decor-frames", Description: "Fine art and coastal prints framed in four wood finishes.", ImageURL: "/images/shobdeal/beyond-the-horizon.jpg", SortOrder: 105},
		{Name: "Living Room", Slug: "living-room", ParentSlug: "home-decor-frames", Description: "Coordinated frames styled for living rooms and lounges.", ImageURL: "/images/shobdeal/gallery-trio.jpg", SortOrder: 106},
		{Name: "Bedroom", Slug: "bedroom", ParentSlug: "home-decor-frames", Description: "Calm prints and muted palettes for bedrooms.", ImageURL: "/images/shobdeal/beyond-the-horizon.jpg", SortOrder: 107},
		{Name: "Kids Room", Slug: "kids-room", ParentSlug: "home-decor-frames", Description: "Playful and gentle wall art for nurseries and kids rooms.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 108},
		{Name: "Frame Sets", Slug: "frame-sets", ParentSlug: "home-decor-frames", Description: "Matched diptychs, trios, and coordinated frame sets.", ImageURL: "/images/shobdeal/gallery-trio.jpg", SortOrder: 109},
		{Name: "Gallery Walls", Slug: "gallery-walls", ParentSlug: "home-decor-frames", Description: "Multi-piece architectural wall curations.", ImageURL: "/images/shobdeal/cover-gallery.jpg", SortOrder: 110},

		// Islamic Gifts -> Islamic Sub-Categories
		{Name: "Calligraphy", Slug: "calligraphy", ParentSlug: "islamic-gifts", Description: "Traditional and architectural Arabic calligraphy wall frames.", ImageURL: "/images/shobdeal/4-qul-collection.jpg", SortOrder: 201},
		{Name: "Ayat & Dua", Slug: "ayat-dua", ParentSlug: "islamic-gifts", Description: "Quranic Ayat and daily Dua frames for calm sanctuary.", ImageURL: "/images/curated/islamic-calligraphy.jpg", SortOrder: 202},
		{Name: "Islamic Abstract Art", Slug: "islamic-abstract-art", ParentSlug: "islamic-gifts", Description: "Contemporary Islamic geometric and abstract wall pieces.", ImageURL: "/images/shobdeal/4-qul-collection.jpg", SortOrder: 203},

		// Personalized Gifts -> Personal Sub-Categories
		{Name: "Nikah Nama", Slug: "nikah-nama", ParentSlug: "personalized-gifts", Description: "Custom typeset Nikahnama heirloom frames.", ImageURL: "/images/curated/nikahnama-frame.jpg", SortOrder: 301},
		{Name: "Kids Frames", Slug: "kids-frames", ParentSlug: "personalized-gifts", Description: "Custom baby birth stats and kids keepsake frames.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 302},
		{Name: "Photo Frames", Slug: "photo-frames", ParentSlug: "personalized-gifts", Description: "Personalized photo and memory frames with protective glass.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 303},
		{Name: "Family Frames", Slug: "family-frames", ParentSlug: "personalized-gifts", Description: "Heirloom family portrait and milestone wall frames.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 304},
		{Name: "Custom Frames", Slug: "custom-frames", ParentSlug: "personalized-gifts", Description: "Bespoke sizes, text, and custom framing orders.", ImageURL: "/images/curated/nikahnama-frame.jpg", SortOrder: 305},

		// Wedding & Housewarming Sub-Categories
		{Name: "Wedding & Nikah Gift Hampers", Slug: "wedding-nikah", ParentSlug: "wedding", Description: "Wedding hampers paired with custom Nikahnama frames.", ImageURL: "/images/curated/nikahnama-frame.jpg", SortOrder: 401},
		{Name: "Housewarming Hampers", Slug: "housewarming-hampers", ParentSlug: "housewarming", Description: "Curated home gifting sets for new houses.", ImageURL: "/images/shobdeal/gallery-trio.jpg", SortOrder: 402},

		// Wooden Engraved Sub-Categories
		{Name: "Monogrammed Leather & Wood Keepsakes", Slug: "monogrammed-keepsakes", ParentSlug: "wooden-engraved", Description: "Engraved leather journals and wooden keepsake sets.", ImageURL: "/images/shobdeal/corporate-gift-diary.jpg", SortOrder: 451},
		{Name: "Custom Engraved Commissions", Slug: "engraved-commissions", ParentSlug: "wooden-engraved", Description: "Custom logo and name engraving commissions.", ImageURL: "/images/shobdeal/corporate-gift-diary.jpg", SortOrder: 452},

		// Gift Hampers Sub-Categories
		{Name: "Islamic Condolence Gifts", Slug: "condolence", ParentSlug: "gift-hampers", Description: "Thoughtful dua and condolence keepsake hampers.", ImageURL: "/images/curated/islamic-calligraphy.jpg", SortOrder: 501},
		{Name: "Festive & Occasion Gifting", Slug: "festive-occasion", ParentSlug: "gift-hampers", Description: "Seasonal Eid, Ramadan, and Boishakh gift boxes.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 502},
		{Name: "Birthday Gift Hampers", Slug: "birthday", ParentSlug: "gift-hampers", Description: "Curated birthday keepsake and journal gift hampers.", ImageURL: "/images/shobdeal/corporate-gift-diary.jpg", SortOrder: 503},
		{Name: "Couple & Anniversary Gifts", Slug: "anniversary", ParentSlug: "gift-hampers", Description: "Romantic and milestone gift boxes for couples.", ImageURL: "/images/curated/nikahnama-frame.jpg", SortOrder: 504},
		{Name: "Aqiqah & Newborn Gifts", Slug: "aqiqah", ParentSlug: "gift-hampers", Description: "Newborn welcome hampers and baby memory frames.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 505},

		// Chocolates Sub-Categories
		{Name: "Assorted Chocolate Boxes", Slug: "assorted", ParentSlug: "chocolates", Description: "Assorted artisanal chocolates in signature gift boxes.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 601},
		{Name: "Premium Dark Chocolate", Slug: "dark", ParentSlug: "chocolates", Description: "Single-origin and rich dark chocolate bars and pralines.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 602},
		{Name: "Milk Chocolate", Slug: "milk", ParentSlug: "chocolates", Description: "Creamy milk chocolate assortments.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 603},
		{Name: "Chocolate & Flowers", Slug: "flowers", ParentSlug: "chocolates", Description: "Paired chocolate gift boxes with floral accents.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 604},

		// Pantry Sub-Categories
		{Name: "Premium Dates", Slug: "premium-dates", ParentSlug: "pantry", Description: "Hand-selected gourmet dates in gift-ready boxes.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 701},
		{Name: "Organic Honey", Slug: "organic-honey", ParentSlug: "pantry", Description: "Pure Sundarban and raw flower honey jars.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 702},
		{Name: "Dry Fruits & Nuts", Slug: "dry-fruits", ParentSlug: "pantry", Description: "Roasted nuts, figs, and premium dry fruit assortments.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 703},
		{Name: "Signature Spices", Slug: "spices", ParentSlug: "pantry", Description: "Aromatic whole spices in airtight pantry jars.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 704},
		{Name: "Tea & Coffee", Slug: "tea-coffee", ParentSlug: "pantry", Description: "Artisanal tea blends and specialty roast coffee.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 705},
		{Name: "Ghee & Organic Oils", Slug: "ghee-oils", ParentSlug: "pantry", Description: "Small-batch pure ghee and cold-pressed pantry oils.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 706},
		{Name: "Gourmet Hampers", Slug: "gourmet-hampers", ParentSlug: "pantry", Description: "Curated pantry staple gift hampers.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 707},

		// Books Sub-Categories
		{Name: "Islamic Literature — Tafsir, Hadith & Seerah", Slug: "islamic-literature", ParentSlug: "books", Description: "Authentic Tafsir, Hadith, Seerah, and reflection titles.", ImageURL: "/images/curated/islamic-calligraphy.jpg", SortOrder: 801},
		{Name: "Personal Growth", Slug: "personal-growth", ParentSlug: "books", Description: "Mindfulness, habits, and purposeful living titles.", ImageURL: "/images/shobdeal/corporate-gift-diary.jpg", SortOrder: 802},
		{Name: "Fiction & Bangla Literature", Slug: "fiction-bangla", ParentSlug: "books", Description: "Classic and contemporary Bangla & world literature.", ImageURL: "/images/shobdeal/corporate-gift-diary.jpg", SortOrder: 803},
		{Name: "Children's Books", Slug: "childrens", ParentSlug: "books", Description: "Illustrated stories and Islamic learning books for children.", ImageURL: "/images/shobdeal/custom-memory-frame.jpg", SortOrder: 804},
		{Name: "Poetry", Slug: "poetry", ParentSlug: "books", Description: "Hardcover poetry collections for thoughtful gifting.", ImageURL: "/images/curated/stories-of-soul.jpg", SortOrder: 805},
		{Name: "Biography & History", Slug: "biography", ParentSlug: "books", Description: "Historical narratives and inspiring biographies.", ImageURL: "/images/curated/islamic-calligraphy.jpg", SortOrder: 806},
		{Name: "Gift Editions", Slug: "gift-editions", ParentSlug: "books", Description: "Clothbound and keepsake hardcover gift editions.", ImageURL: "/images/shobdeal/corporate-gift-diary.jpg", SortOrder: 807},
		{Name: "Book & Gift Bundles", Slug: "bundles", ParentSlug: "books", Description: "Books paired with leather journals or wall frames.", ImageURL: "/images/shobdeal/corporate-gift-diary.jpg", SortOrder: 808},

		// Corporate & Gift Boxes Sub-Categories
		{Name: "Executive Leather Sets", Slug: "executive-leather", ParentSlug: "corporate-gifting", Description: "Debossed leather diaries, pens, and executive desk sets.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 901},
		{Name: "Branded Drinkware", Slug: "branded-drinkware", ParentSlug: "corporate-gifting", Description: "Custom corporate mugs, flasks, and ceramic sets.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 902},
		{Name: "Bulk Gift Hampers", Slug: "bulk-hampers", ParentSlug: "corporate-gifting", Description: "Scaled corporate hampers for events and annual gifting.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 903},
		{Name: "Branded Wall Frames", Slug: "branded-frames", ParentSlug: "corporate-gifting", Description: "Custom office recognition plaques and framed prints.", ImageURL: "/images/shobdeal/cover-gallery.jpg", SortOrder: 904},
		{Name: "Client Appreciation Gifts", Slug: "client-appreciation", ParentSlug: "corporate-gifting", Description: "Curated client milestone and thank-you gift boxes.", ImageURL: "/images/shobdeal/corporate-gift-diary.jpg", SortOrder: 905},
		{Name: "Seasonal Corporate Gifting", Slug: "seasonal-corporate", ParentSlug: "corporate-gifting", Description: "Ramadan, Eid, and New Year corporate gifting collections.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 906},
		{Name: "Custom Gift Collections", Slug: "custom-corporate", ParentSlug: "corporate-gifting", Description: "Bespoke multi-item corporate assortments with logo sleeves.", ImageURL: "/images/curated/corporate-hamper.jpg", SortOrder: 907},
	}

	insertSQL := `INSERT OR IGNORE INTO categories (name, slug, parent_slug, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?, ?)`
	if conn.IsPostgres {
		insertSQL = `INSERT INTO categories (name, slug, parent_slug, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (slug) DO NOTHING`
	}
	for _, c := range taxonomy {
		if _, err := conn.Exec(insertSQL, c.Name, c.Slug, c.ParentSlug, c.Description, c.ImageURL, c.SortOrder); err != nil {
			return fmt.Errorf("sync category %s: %w", c.Slug, err)
		}
	}

	// Nest legacy category slugs cleanly under their matching parent categories if unset
	legacyParents := map[string]string{
		"islamic-calligraphy": "islamic-gifts",
		"wall-art-frames":     "home-decor-frames",
		"nikahnama-memory":    "personalized-gifts",
		"gallery-sets":        "home-decor-frames",
	}
	for slug, parent := range legacyParents {
		_, _ = conn.Exec(`UPDATE categories SET parent_slug = ? WHERE slug = ? AND COALESCE(parent_slug, '') = ''`, parent, slug)
	}

	// Backfill default subcategories on seeded studio products when unset
	productSubs := map[string]string{
		"4-qul-sacred-calligraphy-set":     "calligraphy",
		"surah-al-kahf-architectural-frame": "ayat-dua",
		"beyond-the-horizon-coastal-frame":  "paintings",
		"stories-of-the-soul-abstract-frame": "abstract",
		"signature-ten-piece-gallery-wall":  "gallery-walls",
		"bespoke-nikahnama-heirloom-frame":  "nikah-nama",
		"memory-keepsake-gift-frame":        "photo-frames",
		"artisan-living-room-gallery-trio":  "living-room",
		"custom-leather-journal-gift-set":   "monogrammed-keepsakes",
		"executive-brand-gift-hamper":       "festive-occasion",
	}
	for prodSlug, subSlug := range productSubs {
		_, _ = conn.Exec(`UPDATE products SET subcategory_slug = ? WHERE slug = ? AND COALESCE(subcategory_slug, '') = ''`, subSlug, prodSlug)
	}

	return nil
}

func EnsureJournalArticles(conn *DB) error {
	var count int
	if err := conn.QueryRow(`SELECT COUNT(*) FROM journal_articles`).Scan(&count); err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	// Seed oldest -> newest so ORDER BY id DESC shows the newest article first.
	articles := []models.JournalArticle{
		{
			Slug: "shobdeal-catalogue", Title: "The ShobDeal Catalogue: Architectural Frames & Bespoke Editions",
			Category: "Art & Meaning", SubcategoryLabel: "The ShobDeal Catalogue",
			Date: "August 2026", ReadTime: "3 min read",
			Excerpt: "An overview of our core frame dimensions, solid wood moldings, custom Nikahnamas, and corporate hampers.",
			ImageURL: "/images/shobdeal/4-qul-collection.jpg", RelatedProductSlug: "4-qul-sacred-calligraphy-set",
			Published: true,
			Sections: []models.JournalSection{
				{Heading: "Every Dimension, Tailored to Your Wall", Body: "Standard sizes span 12×10 in, 16×12 in, and 20×16 in, with custom measurements available directly through our studio desk."},
			},
		},
		{
			Slug: "customer-stories", Title: "Customer Stories: Inside Homes & Offices Styled with ShobDeal",
			Category: "Customer Stories", SubcategoryLabel: "Customer Stories",
			Date: "August 2026", ReadTime: "5 min read",
			Excerpt: "Notes from Dhaka and Chattogram households on living with our 4 Qul editions, Nikahnamas, and corporate boxes.",
			ImageURL: "/images/shobdeal/cover-gallery.jpg",
			Published: true,
			Sections: []models.JournalSection{
				{Heading: "From Banani Apartments to Corporate Summits", Body: "Our clients share how framed memories and personalized satin gift boxes marked weddings, new homes, and team milestones across Bangladesh."},
			},
		},
		{
			Slug: "home-decor-styling", Title: "Home Décor & Styling: Lighting Your Gallery Wall Naturally",
			Category: "Home Décor & Styling", SubcategoryLabel: "Home Décor & Styling",
			Date: "September 2026", ReadTime: "4 min read",
			Excerpt: "Placement tips for minimizing window glare on glass frames while highlighting wood grain.",
			ImageURL: "/images/shobdeal/custom-memory-frame.jpg", RelatedProductSlug: "memory-keepsake-gift-frame",
			Published: true,
			Sections: []models.JournalSection{
				{Heading: "Working with Daylight & Warm Sconces", Body: "Position protective glass frames perpendicular to tall windows and pair with warm 2700K–3000K picture lights for serene evening depth."},
			},
		},
		{
			Slug: "book-gifting-guide", Title: "Book Gifting Guide: Pairing Meaningful Reads with Keepsake Frames",
			Category: "Gifting Guides", SubcategoryLabel: "Book Gifting Guide",
			Date: "September 2026", ReadTime: "4 min read",
			Excerpt: "Curating Islamic literature, personal growth, Bangla fiction, and poetry with custom bookmarks and diaries.",
			ImageURL: "/images/curated/nikahnama-frame.jpg", RelatedProductSlug: "bespoke-nikahnama-heirloom-frame",
			Published: true,
			Sections: []models.JournalSection{
				{Heading: "Gifts That Stay on the Bedside Table", Body: "Whether gifting Tafsir & Seerah volumes or Bangla literary classics, pairing a book with a monogrammed journal makes reading deeply personal."},
			},
		},
		{
			Slug: "dates-honey-guide", Title: "Dates & Honey Guide: Traditional Hospitality in Modern Packaging",
			Category: "Gifting Guides", SubcategoryLabel: "Dates & Honey Guide",
			Date: "September 2026", ReadTime: "3 min read",
			Excerpt: "Selecting Premium Dates and raw organic honey for seasonal gifting boxes.",
			ImageURL: "/images/curated/islamic-calligraphy.jpg",
			Published: true,
			Sections: []models.JournalSection{
				{Heading: "Rooted in Warmth & Generosity", Body: "Combining Premium Dates and pure honey inside structured rigid boxes elevates timeless hospitality into a refined keepsake gift."},
			},
		},
		{
			Slug: "pantry-guide", Title: "Pantry Guide: Thoughtful Table Staples for Housewarmings & Eid",
			Category: "Gifting Guides", SubcategoryLabel: "Pantry Guide",
			Date: "October 2026", ReadTime: "4 min read",
			Excerpt: "Composing pantry gift hampers with organic honey, dry fruits, signature spices, and artisanal tea.",
			ImageURL: "/images/shobdeal/beyond-the-horizon.jpg", RelatedProductSlug: "beyond-the-horizon-coastal-frame",
			Published: true,
			Sections: []models.JournalSection{
				{Heading: "A Gift Every Household Enjoys", Body: "Pantry hampers unite daily hospitality with thoughtful presentation—ideal for housewarmings, Ramadan, and family gatherings."},
			},
		},
		{
			Slug: "chocolate-box-guide", Title: "Chocolate Box Guide: Pairing Assortments with Occasion & Ribbon",
			Category: "Gifting Guides", SubcategoryLabel: "Chocolate Box Guide",
			Date: "October 2026", ReadTime: "3 min read",
			Excerpt: "How to build balanced dark and milk chocolate gifting boxes for family milestones and corporate appreciation.",
			ImageURL: "/images/shobdeal/corporate-gift-diary.jpg", RelatedProductSlug: "custom-leather-journal-gift-set",
			Published: true,
			Sections: []models.JournalSection{
				{Heading: "Selecting Box Sizes & Personal Notes", Body: "Pair curated assortment boxes with handwritten message cards and ribbon finishes tailored to the recipient's occasion."},
			},
		},
		{
			Slug: "art-and-meaning", Title: "Art & Meaning: Why Calm Monochrome Spaces Age Gracefully",
			Category: "Art & Meaning", SubcategoryLabel: "Art & Meaning",
			Date: "October 2026", ReadTime: "4 min read",
			Excerpt: "Exploring textured abstraction, maritime horizons, and why understated artwork outlasts seasonal trends.",
			ImageURL: "/images/curated/stories-of-soul.jpg", RelatedProductSlug: "stories-of-the-soul-abstract-frame",
			Published: true,
			Sections: []models.JournalSection{
				{Heading: "Visual Breathing Room", Body: "In bustling cities like Dhaka, home interiors serve as a quiet refuge. Restrained earth tones and crisp gallery matting soothe visual noise rather than competing for attention."},
			},
		},
		{
			Slug: "gift-presentation-guide", Title: "The Art of Presentation: Ribbons, Handwritten Cards & Keepsake Boxes",
			Category: "Gifting Guides", SubcategoryLabel: "Gift Presentation Guide",
			Date: "November 2026", ReadTime: "4 min read",
			Excerpt: "Why the tactile moment of untying a matte ribbon box leaves an impression long after the occasion passes.",
			ImageURL: "/images/curated/corporate-hamper.jpg", RelatedProductSlug: "executive-brand-gift-hamper",
			Published: true,
			Sections: []models.JournalSection{
				{Heading: "Understated Restraint Over Flashy Packaging", Body: "We pair Chalk Ivory tissue lining, Heritage Teal or Soft Black rigid boxes, and grosgrain ribbon so every parcel feels intentional from the first touch."},
				{Heading: "Thoughtful Price-Free Delivery", Body: "When gifting directly to a recipient's home or office, enabling our price-free packing slip and adding a personal note keeps the focus entirely on your sentiment."},
			},
		},
		{
			Slug: "islamic-calligraphy-meaning-stories", Title: "Islamic Calligraphy — Meaning & Quiet Sanctuary in Modern Homes",
			Category: "Art & Meaning", SubcategoryLabel: "Islamic Calligraphy — Meaning & Stories",
			Date: "November 2026", ReadTime: "6 min read",
			Excerpt: "The spiritual resonance of the 4 Qul Surahs and Surah Al-Kahf rendered with restrained architectural typography.",
			ImageURL: "/images/shobdeal/4-qul-collection.jpg", RelatedProductSlug: "4-qul-sacred-calligraphy-set",
			MostRead: true, Published: true,
			Sections: []models.JournalSection{
				{Heading: "Protection, Remembrance & Daily Stillness", Body: "The 4 Qul collection brings together Al-Kafirun, Al-Ikhlas, Al-Falaq, and An-Nas in four balanced compositions—reminding the household of sincerity, refuge, and tawakkul every day."},
				{Heading: "Archival Craftsmanship", Body: "Each edition is printed on 260gsm matte archival stock so letterforms remain crisp under natural daylight without harsh glare."},
			},
		},
		{
			Slug: "frame-buying-guide", Title: "Frame Buying Guide: Choosing Wood Finishes & Glass Protection",
			Category: "Home Décor & Styling", SubcategoryLabel: "Frame Buying Guide",
			Date: "December 2026", ReadTime: "5 min read",
			Excerpt: "A practical reference on 12×10, 16×12, and 20×16 dimensions, solid timber finishes, and crystal glass clarity.",
			ImageURL: "/images/shobdeal/gallery-trio.jpg", RelatedProductSlug: "artisan-living-room-gallery-trio",
			MostRead: true, Published: true,
			Sections: []models.JournalSection{
				{Heading: "Selecting the Right Dimension", Body: "12×10 in fits bedside tables, study shelves, and layered console vignettes. 16×12 in works gracefully in pairs or trios, while 20×16 in anchors living room walls and executive offices."},
				{Heading: "Natural Wood, Walnut, Black, or White", Body: "Natural Wood softens stark white plaster walls; Walnut introduces rich depth beside linen upholstery; Matte Black sharpens modern monochrome calligraphy; Crisp White creates gallery-grade lightness."},
			},
		},
		{
			Slug: "shop-the-setup", Title: "Shop the Setup: Composing a 10-Piece Architectural Wall in Dhaka",
			Category: "Home Décor & Styling", SubcategoryLabel: "Shop the Setup",
			Date: "December 2026", ReadTime: "4 min read",
			Excerpt: "How to pair Natural Wood, Walnut, and Matte Black frames across a warm plaster wall without visual clutter.",
			ImageURL: "/images/shobdeal/cover-gallery.jpg", RelatedProductSlug: "signature-ten-piece-gallery-wall",
			Featured: true, MostRead: true, Published: true,
			Sections: []models.JournalSection{
				{Heading: "Anchor with Proportion Before Colour", Body: "Start by measuring roughly two-thirds of the sofa width beneath your wall. Rather than forcing identical frames into a rigid grid, mix 16×12 in and 20×16 in orientations while keeping a consistent 2.5-inch spacing margin between timber edges."},
				{Heading: "Balancing Calligraphy with Coastal & Abstract Works", Body: "Sacred Islamic calligraphy naturally commands visual stillness. Pairing high-contrast monochrome calligraphy beside warm terracotta abstracts or tranquil seascapes lets each piece breathe while uniting the room in calm warmth."},
			},
		},
	}

	for _, a := range articles {
		secBytes, _ := json.Marshal(a.Sections)
		if _, err := conn.Exec(`
			INSERT INTO journal_articles (
				slug, title, category, subcategory_label,
				published_date, read_time, excerpt, image_url, related_product_slug,
				sections_json, is_featured, is_most_read, is_published
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`,
			a.Slug, a.Title, a.Category, a.SubcategoryLabel,
			a.Date, a.ReadTime, a.Excerpt, a.ImageURL, a.RelatedProductSlug,
			string(secBytes), boolToInt(a.Featured), boolToInt(a.MostRead), boolToInt(a.Published),
		); err != nil {
			return fmt.Errorf("seed journal %s: %w", a.Slug, err)
		}
	}
	return nil
}

func boolToInt(b bool) int {
	if b {
		return 1
	}
	return 0
}
