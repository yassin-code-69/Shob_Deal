package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strings"

	"shobdeal-backend/internal/db"
	"shobdeal-backend/internal/models"
)

type PublicHandler struct {
	DB *db.DB
}

func (h *PublicHandler) Health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok", "service": "shobdeal-api"})
}

func (h *PublicHandler) GetSettings(w http.ResponseWriter, r *http.Request) {
	var s models.StoreSettings
	err := h.DB.QueryRow(`
		SELECT brand_name, announcement_text, promo_strip_text,
		       whatsapp_number, support_email, store_address,
		       dhaka_shipping_fee, outside_shipping_fee, gift_wrap_fee
		FROM store_settings WHERE id = 1
	`).Scan(
		&s.BrandName, &s.AnnouncementText, &s.PromoStripText,
		&s.WhatsAppNumber, &s.SupportEmail, &s.StoreAddress,
		&s.DhakaShippingFee, &s.OutsideShippingFee, &s.GiftWrapFee,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load settings")
		return
	}
	writeJSON(w, http.StatusOK, s)
}

func (h *PublicHandler) ListCategories(w http.ResponseWriter, r *http.Request) {
	rows, err := h.DB.Query(`
		SELECT id, name, slug, COALESCE(parent_slug, ''), description, image_url, sort_order, created_at
		FROM categories
		ORDER BY (CASE WHEN COALESCE(parent_slug, '') = '' THEN 0 ELSE 1 END) ASC, sort_order ASC, id ASC
	`)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to query categories")
		return
	}
	defer rows.Close()

	var list []models.Category
	for rows.Next() {
		var c models.Category
		if err := rows.Scan(&c.ID, &c.Name, &c.Slug, &c.ParentSlug, &c.Description, &c.ImageURL, &c.SortOrder, &c.CreatedAt); err != nil {
			writeError(w, http.StatusInternalServerError, "failed to scan category")
			return
		}
		list = append(list, c)
	}
	if list == nil {
		list = []models.Category{}
	}
	writeJSON(w, http.StatusOK, list)
}

func (h *PublicHandler) ListProducts(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	category := strings.TrimSpace(q.Get("category"))
	subcategory := strings.TrimSpace(q.Get("sub"))
	if subcategory == "" {
		subcategory = strings.TrimSpace(q.Get("subcategory"))
	}
	search := strings.TrimSpace(q.Get("search"))
	featured := q.Get("featured")
	sale := q.Get("sale")
	sortParam := q.Get("sort")

	query := `
		SELECT p.id, p.title, p.slug, p.sku, p.category_slug, COALESCE(p.subcategory_slug, ''),
		       p.subtitle, p.description, p.base_price, p.compare_at_price, p.badge,
		       p.images_json, p.finishes_json, p.sizes_json, p.specs_json,
		       p.stock, p.is_featured, p.is_customizable, p.is_active,
		       p.created_at, p.updated_at, COALESCE(c.name, ''), COALESCE(sc.name, '')
		FROM products p
		LEFT JOIN categories c ON c.slug = p.category_slug
		LEFT JOIN categories sc ON sc.slug = p.subcategory_slug
		WHERE p.is_active = 1
	`
	var args []interface{}

	if category != "" && category != "all" {
		switch category {
		case "wall-art-frames":
			if subcategory != "" {
				query += ` AND (p.category_slug IN ('wall-art-frames', 'home-decor-frames') OR p.subcategory_slug = 'wall-art-frames')`
			} else {
				query += ` AND (p.category_slug IN ('wall-art-frames', 'home-decor-frames') OR p.subcategory_slug = 'wall-art-frames' OR p.category_slug IN (SELECT slug FROM categories WHERE parent_slug = 'wall-art-frames'))`
			}
		case "islamic-calligraphy":
			if subcategory != "" {
				query += ` AND (p.category_slug IN ('islamic-calligraphy', 'islamic-gifts', 'home-decor-frames') OR p.subcategory_slug = 'islamic-calligraphy')`
			} else {
				query += ` AND (p.category_slug IN ('islamic-calligraphy', 'islamic-gifts') OR p.subcategory_slug = 'islamic-calligraphy' OR p.category_slug IN (SELECT slug FROM categories WHERE parent_slug IN ('islamic-calligraphy', 'islamic-gifts')))`
			}
		case "chocolates":
			query += ` AND (p.category_slug IN ('chocolates', 'chocolates-blooms') OR p.subcategory_slug IN ('chocolates', 'assorted', 'dark', 'milk', 'chocolate-bars', 'festive-chocolates', 'homemade-chocolate'))`
		case "flower-collection", "flowers":
			query += ` AND (p.category_slug IN ('flower-collection', 'flowers') OR p.subcategory_slug IN ('flowers', 'flower-bouquets', 'mixed-flower-bouquets', 'floral-arrangements', 'preserved-flowers') OR p.category_slug IN (SELECT slug FROM categories WHERE parent_slug = 'flower-collection'))`
		default:
			query += ` AND (p.category_slug = ? OR p.subcategory_slug = ? OR p.category_slug IN (SELECT slug FROM categories WHERE parent_slug = ?))`
			args = append(args, category, category, category)
		}
	}
	if subcategory != "" {
		switch subcategory {
		case "abstract":
			query += ` AND (p.subcategory_slug IN ('abstract', 'islamic-abstract-art') OR p.category_slug = 'abstract' OR LOWER(p.title) LIKE '%abstract%')`
		case "islamic-abstract-art":
			query += ` AND (p.subcategory_slug = 'islamic-abstract-art' OR p.category_slug = 'islamic-abstract-art' OR ((p.category_slug IN ('islamic-calligraphy', 'islamic-gifts', 'home-decor-frames') OR p.subcategory_slug = 'islamic-calligraphy') AND LOWER(p.title) LIKE '%abstract%'))`
		case "ayat-dua", "ayat-and-dua":
			query += ` AND (p.subcategory_slug IN ('ayat-dua', 'ayat-and-dua') OR p.category_slug IN ('ayat-dua', 'ayat-and-dua'))`
		default:
			query += ` AND (p.subcategory_slug = ? OR p.category_slug = ?)`
			args = append(args, subcategory, subcategory)
		}
	}
	if featured == "true" || featured == "1" {
		query += ` AND p.is_featured = 1`
	}
	if sale == "true" || sale == "1" {
		query += ` AND p.compare_at_price > p.base_price`
	}
	if search != "" {
		like := "%" + search + "%"
		query += ` AND (LOWER(p.title) LIKE LOWER(?) OR LOWER(p.subtitle) LIKE LOWER(?) OR LOWER(p.description) LIKE LOWER(?) OR LOWER(p.sku) LIKE LOWER(?))`
		args = append(args, like, like, like, like)
	}

	switch sortParam {
	case "price_asc":
		query += ` ORDER BY p.base_price ASC`
	case "price_desc":
		query += ` ORDER BY p.base_price DESC`
	case "newest":
		query += ` ORDER BY p.id DESC`
	default:
		query += ` ORDER BY p.is_featured DESC, p.id ASC`
	}

	rows, err := h.DB.Query(query, args...)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load products")
		return
	}
	defer rows.Close()

	var products []models.Product
	for rows.Next() {
		p, err := scanProduct(rows)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "failed to parse product")
			return
		}
		products = append(products, p)
	}
	if products == nil {
		products = []models.Product{}
	}
	writeJSON(w, http.StatusOK, products)
}

func (h *PublicHandler) GetProduct(w http.ResponseWriter, r *http.Request) {
	slug := r.PathValue("slug")
	row := h.DB.QueryRow(`
		SELECT p.id, p.title, p.slug, p.sku, p.category_slug, COALESCE(p.subcategory_slug, ''),
		       p.subtitle, p.description, p.base_price, p.compare_at_price, p.badge,
		       p.images_json, p.finishes_json, p.sizes_json, p.specs_json,
		       p.stock, p.is_featured, p.is_customizable, p.is_active,
		       p.created_at, p.updated_at, COALESCE(c.name, ''), COALESCE(sc.name, '')
		FROM products p
		LEFT JOIN categories c ON c.slug = p.category_slug
		LEFT JOIN categories sc ON sc.slug = p.subcategory_slug
		WHERE p.slug = ? AND p.is_active = 1
	`, slug)

	p, err := scanProduct(row)
	if err == sql.ErrNoRows {
		writeError(w, http.StatusNotFound, "product not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load product")
		return
	}

	// Fetch up to 4 related products
	relRows, err := h.DB.Query(`
		SELECT p.id, p.title, p.slug, p.sku, p.category_slug, COALESCE(p.subcategory_slug, ''),
		       p.subtitle, p.description, p.base_price, p.compare_at_price, p.badge,
		       p.images_json, p.finishes_json, p.sizes_json, p.specs_json,
		       p.stock, p.is_featured, p.is_customizable, p.is_active,
		       p.created_at, p.updated_at, COALESCE(c.name, ''), COALESCE(sc.name, '')
		FROM products p
		LEFT JOIN categories c ON c.slug = p.category_slug
		LEFT JOIN categories sc ON sc.slug = p.subcategory_slug
		WHERE p.is_active = 1 AND p.slug != ?
		ORDER BY (p.category_slug = ?) DESC, p.is_featured DESC, p.id ASC
		LIMIT 4
	`, slug, p.CategorySlug)

	var related []models.Product
	if err == nil {
		defer relRows.Close()
		for relRows.Next() {
			if rp, err := scanProduct(relRows); err == nil {
				related = append(related, rp)
			}
		}
	}
	if related == nil {
		related = []models.Product{}
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"product": p,
		"related": related,
	})
}

type createOrderItemReq struct {
	ProductID  int64  `json:"productId"`
	Finish     string `json:"finish"`
	SizeLabel  string `json:"sizeLabel"`
	Quantity   int    `json:"quantity"`
	CustomNote string `json:"customNote"`
}

type createOrderReq struct {
	CustomerName  string               `json:"customerName"`
	CustomerPhone string               `json:"customerPhone"`
	CustomerEmail string               `json:"customerEmail"`
	Address       string               `json:"address"`
	City          string               `json:"city"`
	DeliveryZone  string               `json:"deliveryZone"`
	PaymentMethod string               `json:"paymentMethod"`
	IsGift        bool                 `json:"isGift"`
	GiftWrapColor string               `json:"giftWrapColor"`
	GiftOccasion  string               `json:"giftOccasion"`
	GiftMessage   string               `json:"giftMessage"`
	HidePrice     bool                 `json:"hidePrice"`
	Notes         string               `json:"notes"`
	Items         []createOrderItemReq `json:"items"`
}

func (h *PublicHandler) CreateOrder(w http.ResponseWriter, r *http.Request) {
	var req createOrderReq
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}

	req.CustomerName = strings.TrimSpace(req.CustomerName)
	req.CustomerPhone = strings.TrimSpace(req.CustomerPhone)
	req.Address = strings.TrimSpace(req.Address)
	if req.CustomerName == "" || req.CustomerPhone == "" || req.Address == "" {
		writeError(w, http.StatusBadRequest, "name, phone, and address are required")
		return
	}
	if len(req.Items) == 0 {
		writeError(w, http.StatusBadRequest, "order must contain at least one item")
		return
	}
	if req.City == "" {
		req.City = "Dhaka"
	}
	if req.DeliveryZone == "" {
		req.DeliveryZone = "inside_dhaka"
	}
	if req.PaymentMethod == "" {
		req.PaymentMethod = "cod"
	}

	var dhakaFee, outsideFee, wrapFeeSetting int
	_ = h.DB.QueryRow(`SELECT dhaka_shipping_fee, outside_shipping_fee, gift_wrap_fee FROM store_settings WHERE id = 1`).
		Scan(&dhakaFee, &outsideFee, &wrapFeeSetting)
	if dhakaFee == 0 {
		dhakaFee = 100
	}
	if outsideFee == 0 {
		outsideFee = 150
	}
	if wrapFeeSetting == 0 {
		wrapFeeSetting = 60
	}

	tx, err := h.DB.BeginTxCompat()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to start transaction")
		return
	}
	defer tx.Rollback()

	subtotal := 0
	var resolvedItems []models.OrderItem

	for _, reqItem := range req.Items {
		if reqItem.Quantity < 1 {
			writeError(w, http.StatusBadRequest, "invalid item quantity")
			return
		}
		var pid int64
		var pslug, ptitle, imgsJSON, sizesJSON string
		var basePrice int
		err := tx.QueryRow(`
			SELECT id, slug, title, base_price, images_json, sizes_json
			FROM products WHERE id = ? AND is_active = 1
		`, reqItem.ProductID).Scan(&pid, &pslug, &ptitle, &basePrice, &imgsJSON, &sizesJSON)
		if err != nil {
			writeError(w, http.StatusBadRequest, "one or more products not found")
			return
		}

		var imgs []string
		var sizes []models.SizeOption
		_ = json.Unmarshal([]byte(imgsJSON), &imgs)
		_ = json.Unmarshal([]byte(sizesJSON), &sizes)

		unitPrice := basePrice
		for _, s := range sizes {
			if s.Label == reqItem.SizeLabel && s.Price > 0 {
				unitPrice = s.Price
				break
			}
		}

		imgURL := ""
		if len(imgs) > 0 {
			imgURL = imgs[0]
		}

		subtotal += unitPrice * reqItem.Quantity
		resolvedItems = append(resolvedItems, models.OrderItem{
			ProductID:   pid,
			ProductSlug: pslug,
			Title:       ptitle,
			ImageURL:    imgURL,
			Finish:      reqItem.Finish,
			SizeLabel:   reqItem.SizeLabel,
			UnitPrice:   unitPrice,
			Quantity:    reqItem.Quantity,
			CustomNote:  strings.TrimSpace(reqItem.CustomNote),
		})
	}

	giftWrapFee := 0
	if req.IsGift {
		giftWrapFee = wrapFeeSetting
	}
	shippingFee := dhakaFee
	if req.DeliveryZone == "outside_dhaka" {
		shippingFee = outsideFee
	}
	total := subtotal + giftWrapFee + shippingFee
	orderCode := generateOrderCode()

	isGiftInt := 0
	if req.IsGift {
		isGiftInt = 1
	}
	hidePriceInt := 0
	if req.HidePrice {
		hidePriceInt = 1
	}

	orderID, err := tx.InsertID(`
		INSERT INTO orders (
			order_code, customer_name, customer_phone, customer_email,
			address, city, delivery_zone, payment_method,
			is_gift, gift_wrap_color, gift_occasion, gift_message, hide_price,
			subtotal, gift_wrap_fee, shipping_fee, total, status, notes
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
	`,
		orderCode, req.CustomerName, req.CustomerPhone, strings.TrimSpace(req.CustomerEmail),
		req.Address, req.City, req.DeliveryZone, req.PaymentMethod,
		isGiftInt, req.GiftWrapColor, req.GiftOccasion, strings.TrimSpace(req.GiftMessage), hidePriceInt,
		subtotal, giftWrapFee, shippingFee, total, strings.TrimSpace(req.Notes),
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create order")
		return
	}

	for i := range resolvedItems {
		it := &resolvedItems[i]
		it.OrderID = orderID
		itemID, err := tx.InsertID(`
			INSERT INTO order_items (
				order_id, product_id, product_slug, title, image_url,
				finish, size_label, unit_price, quantity, custom_note
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`, orderID, it.ProductID, it.ProductSlug, it.Title, it.ImageURL, it.Finish, it.SizeLabel, it.UnitPrice, it.Quantity, it.CustomNote)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "failed to insert order item")
			return
		}
		it.ID = itemID
	}

	if err := tx.Commit(); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to commit order")
		return
	}

	order := models.Order{
		ID:            orderID,
		OrderCode:     orderCode,
		CustomerName:  req.CustomerName,
		CustomerPhone: req.CustomerPhone,
		CustomerEmail: req.CustomerEmail,
		Address:       req.Address,
		City:          req.City,
		DeliveryZone:  req.DeliveryZone,
		PaymentMethod: req.PaymentMethod,
		IsGift:        req.IsGift,
		GiftWrapColor: req.GiftWrapColor,
		GiftOccasion:  req.GiftOccasion,
		GiftMessage:   req.GiftMessage,
		HidePrice:     req.HidePrice,
		Subtotal:      subtotal,
		GiftWrapFee:   giftWrapFee,
		ShippingFee:   shippingFee,
		Total:         total,
		Status:        "pending",
		Notes:         req.Notes,
		Items:         resolvedItems,
	}

	writeJSON(w, http.StatusCreated, order)
}

func (h *PublicHandler) TrackOrder(w http.ResponseWriter, r *http.Request) {
	code := strings.TrimSpace(r.URL.Query().Get("code"))
	if code == "" {
		writeError(w, http.StatusBadRequest, "order code is required")
		return
	}

	var o models.Order
	var isGiftInt, hidePriceInt int
	err := h.DB.QueryRow(`
		SELECT id, order_code, customer_name, customer_phone, customer_email,
		       address, city, delivery_zone, payment_method,
		       is_gift, gift_wrap_color, gift_occasion, gift_message, hide_price,
		       subtotal, gift_wrap_fee, shipping_fee, total, status, notes, created_at, updated_at
		FROM orders WHERE UPPER(order_code) = UPPER(?)
	`, code).Scan(
		&o.ID, &o.OrderCode, &o.CustomerName, &o.CustomerPhone, &o.CustomerEmail,
		&o.Address, &o.City, &o.DeliveryZone, &o.PaymentMethod,
		&isGiftInt, &o.GiftWrapColor, &o.GiftOccasion, &o.GiftMessage, &hidePriceInt,
		&o.Subtotal, &o.GiftWrapFee, &o.ShippingFee, &o.Total, &o.Status, &o.Notes, &o.CreatedAt, &o.UpdatedAt,
	)
	if err == sql.ErrNoRows {
		writeError(w, http.StatusNotFound, "no order found with that reference code")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to track order")
		return
	}
	o.IsGift = isGiftInt == 1
	o.HidePrice = hidePriceInt == 1
	o.Items, _ = loadOrderItems(h.DB, o.ID)

	writeJSON(w, http.StatusOK, o)
}

func (h *PublicHandler) CreateInquiry(w http.ResponseWriter, r *http.Request) {
	var req models.CustomInquiry
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON")
		return
	}
	req.Name = strings.TrimSpace(req.Name)
	req.Phone = strings.TrimSpace(req.Phone)
	if req.Name == "" || req.Phone == "" {
		writeError(w, http.StatusBadRequest, "name and phone are required")
		return
	}
	if req.InquiryType == "" {
		req.InquiryType = "Corporate Gifting"
	}

	id, err := h.DB.InsertID(`
		INSERT INTO custom_inquiries (name, company, phone, email, inquiry_type, quantity, budget_range, details, status)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new')
	`, req.Name, strings.TrimSpace(req.Company), req.Phone, strings.TrimSpace(req.Email), req.InquiryType, req.Quantity, req.BudgetRange, strings.TrimSpace(req.Details))
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to submit inquiry")
		return
	}
	req.ID = id
	req.Status = "new"
	writeJSON(w, http.StatusCreated, req)
}

func (h *PublicHandler) ListJournalArticles(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	category := strings.TrimSpace(q.Get("category"))
	search := strings.TrimSpace(q.Get("search"))

	query := `
		SELECT id, slug, title, category, subcategory_label,
		       published_date, read_time, excerpt, image_url, related_product_slug,
		       sections_json, is_featured, is_most_read, is_published,
		       created_at, updated_at
		FROM journal_articles
		WHERE is_published = 1
	`
	var args []interface{}
	if category != "" && category != "All" {
		query += ` AND category = ?`
		args = append(args, category)
	}
	if search != "" {
		like := "%" + search + "%"
		query += ` AND (LOWER(title) LIKE LOWER(?) OR LOWER(excerpt) LIKE LOWER(?) OR LOWER(subcategory_label) LIKE LOWER(?))`
		args = append(args, like, like, like)
	}
	query += ` ORDER BY id DESC`

	rows, err := h.DB.Query(query, args...)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load journal articles")
		return
	}
	defer rows.Close()

	var list []models.JournalArticle
	for rows.Next() {
		a, err := scanJournalArticle(rows)
		if err == nil {
			list = append(list, a)
		}
	}
	if list == nil {
		list = []models.JournalArticle{}
	}
	writeJSON(w, http.StatusOK, list)
}

func (h *PublicHandler) GetJournalArticle(w http.ResponseWriter, r *http.Request) {
	slug := r.PathValue("slug")
	row := h.DB.QueryRow(`
		SELECT id, slug, title, category, subcategory_label,
		       published_date, read_time, excerpt, image_url, related_product_slug,
		       sections_json, is_featured, is_most_read, is_published,
		       created_at, updated_at
		FROM journal_articles
		WHERE slug = ? AND is_published = 1
	`, slug)

	article, err := scanJournalArticle(row)
	if err == sql.ErrNoRows {
		writeError(w, http.StatusNotFound, "article not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load article")
		return
	}

	relRows, err := h.DB.Query(`
		SELECT id, slug, title, category, subcategory_label,
		       published_date, read_time, excerpt, image_url, related_product_slug,
		       sections_json, is_featured, is_most_read, is_published,
		       created_at, updated_at
		FROM journal_articles
		WHERE is_published = 1 AND slug != ?
		ORDER BY id DESC
		LIMIT 3
	`, slug)
	var related []models.JournalArticle
	if err == nil {
		defer relRows.Close()
		for relRows.Next() {
			if ra, err := scanJournalArticle(relRows); err == nil {
				related = append(related, ra)
			}
		}
	}
	if related == nil {
		related = []models.JournalArticle{}
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"article": article,
		"related": related,
	})
}
