package handlers

import (
	"bytes"
	"crypto/sha1"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"
	"shobdeal-backend/internal/auth"
	"shobdeal-backend/internal/config"
	"shobdeal-backend/internal/db"
	"shobdeal-backend/internal/models"
)

type AdminHandler struct {
	DB  *db.DB
	Cfg config.Config
}

type loginReq struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (h *AdminHandler) Login(w http.ResponseWriter, r *http.Request) {
	var req loginReq
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}
	req.Email = strings.TrimSpace(strings.ToLower(req.Email))

	var user models.AdminUser
	var passHash string
	err := h.DB.QueryRow(`SELECT id, email, password_hash, name, role FROM admin_users WHERE LOWER(email) = ?`, req.Email).
		Scan(&user.ID, &user.Email, &passHash, &user.Name, &user.Role)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "invalid email or password")
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(passHash), []byte(req.Password)); err != nil {
		writeError(w, http.StatusUnauthorized, "invalid email or password")
		return
	}

	token, err := auth.GenerateToken(h.Cfg.JWTSecret, user.ID, user.Email, user.Name, user.Role)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create session token")
		return
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"token": token,
		"user":  user,
	})
}

func (h *AdminHandler) Me(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(auth.AdminClaimsKey).(*auth.Claims)
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	writeJSON(w, http.StatusOK, models.AdminUser{
		ID:    claims.UserID,
		Email: claims.Email,
		Name:  claims.Name,
		Role:  claims.Role,
	})
}

func (h *AdminHandler) ChangePassword(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(auth.AdminClaimsKey).(*auth.Claims)
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	var req struct {
		CurrentPassword string `json:"currentPassword"`
		NewPassword     string `json:"newPassword"`
		NewEmail        string `json:"newEmail"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}
	if len(req.NewPassword) < 6 {
		writeError(w, http.StatusBadRequest, "new password must be at least 6 characters")
		return
	}

	var passHash, currentEmail string
	err := h.DB.QueryRow(`SELECT email, password_hash FROM admin_users WHERE id = ?`, claims.UserID).
		Scan(&currentEmail, &passHash)
	if err != nil {
		writeError(w, http.StatusNotFound, "admin user not found")
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(passHash), []byte(req.CurrentPassword)); err != nil {
		writeError(w, http.StatusUnauthorized, "current password is incorrect")
		return
	}

	newHash, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to hash password")
		return
	}

	targetEmail := currentEmail
	if strings.TrimSpace(req.NewEmail) != "" {
		targetEmail = strings.TrimSpace(strings.ToLower(req.NewEmail))
	}

	if _, err := h.DB.Exec(
		`UPDATE admin_users SET email = ?, password_hash = ? WHERE id = ?`,
		targetEmail, string(newHash), claims.UserID,
	); err != nil {
		writeError(w, http.StatusBadRequest, "failed to update admin credentials (email may already exist)")
		return
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"updated": true,
		"email":   targetEmail,
	})
}

func (h *AdminHandler) DashboardStats(w http.ResponseWriter, r *http.Request) {
	var stats models.DashboardStats
	stats.StatusBreakdown = make(map[string]int)

	_ = h.DB.QueryRow(`SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != 'cancelled'`).Scan(&stats.TotalRevenue)
	_ = h.DB.QueryRow(`SELECT COUNT(*) FROM orders`).Scan(&stats.TotalOrders)
	_ = h.DB.QueryRow(`SELECT COUNT(*) FROM orders WHERE status = 'pending'`).Scan(&stats.PendingOrders)
	_ = h.DB.QueryRow(`SELECT COUNT(*) FROM orders WHERE is_gift = 1`).Scan(&stats.GiftOrdersCount)
	_ = h.DB.QueryRow(`SELECT COUNT(*) FROM products`).Scan(&stats.TotalProducts)
	_ = h.DB.QueryRow(`SELECT COUNT(*) FROM products WHERE stock <= 10`).Scan(&stats.LowStockProducts)
	_ = h.DB.QueryRow(`SELECT COUNT(*) FROM custom_inquiries WHERE status IN ('new', 'in_review')`).Scan(&stats.OpenInquiries)

	statusRows, err := h.DB.Query(`SELECT status, COUNT(*) FROM orders GROUP BY status`)
	if err == nil {
		for statusRows.Next() {
			var st string
			var cnt int
			if err := statusRows.Scan(&st, &cnt); err == nil {
				stats.StatusBreakdown[st] = cnt
			}
		}
		statusRows.Close()
	}

	recentRows, err := h.DB.Query(`
		SELECT id, order_code, customer_name, customer_phone, customer_email,
		       address, city, delivery_zone, payment_method,
		       is_gift, gift_wrap_color, gift_occasion, gift_message, hide_price,
		       subtotal, gift_wrap_fee, shipping_fee, total, status, notes, created_at, updated_at
		FROM orders ORDER BY id DESC LIMIT 6
	`)
	if err == nil {
		for recentRows.Next() {
			var o models.Order
			var isGiftInt, hidePriceInt int
			if err := recentRows.Scan(
				&o.ID, &o.OrderCode, &o.CustomerName, &o.CustomerPhone, &o.CustomerEmail,
				&o.Address, &o.City, &o.DeliveryZone, &o.PaymentMethod,
				&isGiftInt, &o.GiftWrapColor, &o.GiftOccasion, &o.GiftMessage, &hidePriceInt,
				&o.Subtotal, &o.GiftWrapFee, &o.ShippingFee, &o.Total, &o.Status, &o.Notes, &o.CreatedAt, &o.UpdatedAt,
			); err == nil {
				o.IsGift = isGiftInt == 1
				o.HidePrice = hidePriceInt == 1
				stats.RecentOrders = append(stats.RecentOrders, o)
			}
		}
		recentRows.Close()
		for i := range stats.RecentOrders {
			stats.RecentOrders[i].Items, _ = loadOrderItems(h.DB, stats.RecentOrders[i].ID)
		}
	}
	if stats.RecentOrders == nil {
		stats.RecentOrders = []models.Order{}
	}

	writeJSON(w, http.StatusOK, stats)
}

func (h *AdminHandler) ListProducts(w http.ResponseWriter, r *http.Request) {
	rows, err := h.DB.Query(`
		SELECT p.id, p.title, p.slug, p.sku, p.category_slug, COALESCE(p.subcategory_slug, ''),
		       p.subtitle, p.description, p.base_price, p.compare_at_price, p.badge,
		       p.images_json, p.finishes_json, p.sizes_json, p.specs_json,
		       p.stock, p.is_featured, p.is_customizable, p.is_active,
		       p.created_at, p.updated_at, COALESCE(c.name, ''), COALESCE(sc.name, '')
		FROM products p
		LEFT JOIN categories c ON c.slug = p.category_slug
		LEFT JOIN categories sc ON sc.slug = p.subcategory_slug
		ORDER BY p.id DESC
	`)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load products")
		return
	}
	defer rows.Close()

	var list []models.Product
	for rows.Next() {
		p, err := scanProduct(rows)
		if err == nil {
			list = append(list, p)
		}
	}
	if list == nil {
		list = []models.Product{}
	}
	writeJSON(w, http.StatusOK, list)
}

func (h *AdminHandler) CreateProduct(w http.ResponseWriter, r *http.Request) {
	var p models.Product
	if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON")
		return
	}
	if strings.TrimSpace(p.Title) == "" || p.BasePrice <= 0 {
		writeError(w, http.StatusBadRequest, "title and basePrice > 0 are required")
		return
	}
	if strings.TrimSpace(p.Slug) == "" {
		p.Slug = slugify(p.Title)
	} else {
		p.Slug = slugify(p.Slug)
	}
	if strings.TrimSpace(p.SKU) == "" {
		p.SKU = fmt.Sprintf("SD-%d", time.Now().Unix()%100000)
	}
	if len(p.Finishes) == 0 {
		p.Finishes = []string{"Natural Wood", "Black", "White", "Walnut"}
	}
	if len(p.Sizes) == 0 {
		p.Sizes = []models.SizeOption{{Label: "12×10 in", Price: p.BasePrice}}
	}

	imgs, _ := json.Marshal(p.Images)
	finishes, _ := json.Marshal(p.Finishes)
	sizes, _ := json.Marshal(p.Sizes)
	specs, _ := json.Marshal(p.Specs)

	feat := 0
	if p.IsFeatured {
		feat = 1
	}
	custom := 0
	if p.IsCustomizable {
		custom = 1
	}
	active := 0
	if p.IsActive {
		active = 1
	}

	id, err := h.DB.InsertID(`
		INSERT INTO products (
			title, slug, sku, category_slug, subcategory_slug, subtitle, description,
			base_price, compare_at_price, badge,
			images_json, finishes_json, sizes_json, specs_json,
			stock, is_featured, is_customizable, is_active
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`,
		p.Title, p.Slug, p.SKU, p.CategorySlug, strings.TrimSpace(p.SubcategorySlug), p.Subtitle, p.Description,
		p.BasePrice, p.CompareAtPrice, p.Badge,
		string(imgs), string(finishes), string(sizes), string(specs),
		p.Stock, feat, custom, active,
	)
	if err != nil {
		writeError(w, http.StatusBadRequest, "failed to create product (slug may already exist)")
		return
	}
	p.ID = id
	writeJSON(w, http.StatusCreated, p)
}

func (h *AdminHandler) UpdateProduct(w http.ResponseWriter, r *http.Request) {
	idStr := r.PathValue("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid product id")
		return
	}

	var p models.Product
	if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON")
		return
	}
	if strings.TrimSpace(p.Title) == "" || p.BasePrice <= 0 {
		writeError(w, http.StatusBadRequest, "title and basePrice > 0 are required")
		return
	}
	if strings.TrimSpace(p.Slug) == "" {
		p.Slug = slugify(p.Title)
	} else {
		p.Slug = slugify(p.Slug)
	}

	imgs, _ := json.Marshal(p.Images)
	finishes, _ := json.Marshal(p.Finishes)
	sizes, _ := json.Marshal(p.Sizes)
	specs, _ := json.Marshal(p.Specs)

	feat := 0
	if p.IsFeatured {
		feat = 1
	}
	custom := 0
	if p.IsCustomizable {
		custom = 1
	}
	active := 0
	if p.IsActive {
		active = 1
	}

	res, err := h.DB.Exec(`
		UPDATE products SET
			title = ?, slug = ?, sku = ?, category_slug = ?, subcategory_slug = ?, subtitle = ?, description = ?,
			base_price = ?, compare_at_price = ?, badge = ?,
			images_json = ?, finishes_json = ?, sizes_json = ?, specs_json = ?,
			stock = ?, is_featured = ?, is_customizable = ?, is_active = ?,
			updated_at = CURRENT_TIMESTAMP
		WHERE id = ?
	`,
		p.Title, p.Slug, p.SKU, p.CategorySlug, strings.TrimSpace(p.SubcategorySlug), p.Subtitle, p.Description,
		p.BasePrice, p.CompareAtPrice, p.Badge,
		string(imgs), string(finishes), string(sizes), string(specs),
		p.Stock, feat, custom, active, id,
	)
	if err != nil {
		writeError(w, http.StatusBadRequest, "failed to update product")
		return
	}
	aff, _ := res.RowsAffected()
	if aff == 0 {
		writeError(w, http.StatusNotFound, "product not found")
		return
	}
	p.ID = id
	writeJSON(w, http.StatusOK, p)
}

func (h *AdminHandler) DeleteProduct(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid id")
		return
	}
	res, err := h.DB.Exec(`DELETE FROM products WHERE id = ?`, id)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to delete product")
		return
	}
	aff, _ := res.RowsAffected()
	if aff == 0 {
		writeError(w, http.StatusNotFound, "product not found")
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"deleted": true})
}

func (h *AdminHandler) CreateCategory(w http.ResponseWriter, r *http.Request) {
	var c models.Category
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON")
		return
	}
	if strings.TrimSpace(c.Name) == "" {
		writeError(w, http.StatusBadRequest, "category name is required")
		return
	}
	if strings.TrimSpace(c.Slug) == "" {
		c.Slug = slugify(c.Name)
	}
	c.ParentSlug = strings.TrimSpace(c.ParentSlug)
	id, err := h.DB.InsertID(
		`INSERT INTO categories (name, slug, parent_slug, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?, ?)`,
		c.Name, c.Slug, c.ParentSlug, c.Description, c.ImageURL, c.SortOrder,
	)
	if err != nil {
		writeError(w, http.StatusBadRequest, "failed to create category")
		return
	}
	c.ID = id
	writeJSON(w, http.StatusCreated, c)
}

func (h *AdminHandler) DeleteCategory(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid id")
		return
	}
	_, err = h.DB.Exec(`DELETE FROM categories WHERE id = ?`, id)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to delete category")
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"deleted": true})
}

func (h *AdminHandler) ListOrders(w http.ResponseWriter, r *http.Request) {
	statusFilter := strings.TrimSpace(r.URL.Query().Get("status"))
	query := `
		SELECT id, order_code, customer_name, customer_phone, customer_email,
		       address, city, delivery_zone, payment_method,
		       is_gift, gift_wrap_color, gift_occasion, gift_message, hide_price,
		       subtotal, gift_wrap_fee, shipping_fee, total, status, notes, created_at, updated_at
		FROM orders
	`
	var args []interface{}
	if statusFilter != "" && statusFilter != "all" {
		query += ` WHERE status = ?`
		args = append(args, statusFilter)
	}
	query += ` ORDER BY id DESC`

	rows, err := h.DB.Query(query, args...)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list orders")
		return
	}
	defer rows.Close()

	var orders []models.Order
	for rows.Next() {
		var o models.Order
		var isGiftInt, hidePriceInt int
		if err := rows.Scan(
			&o.ID, &o.OrderCode, &o.CustomerName, &o.CustomerPhone, &o.CustomerEmail,
			&o.Address, &o.City, &o.DeliveryZone, &o.PaymentMethod,
			&isGiftInt, &o.GiftWrapColor, &o.GiftOccasion, &o.GiftMessage, &hidePriceInt,
			&o.Subtotal, &o.GiftWrapFee, &o.ShippingFee, &o.Total, &o.Status, &o.Notes, &o.CreatedAt, &o.UpdatedAt,
		); err != nil {
			continue
		}
		o.IsGift = isGiftInt == 1
		o.HidePrice = hidePriceInt == 1
		orders = append(orders, o)
	}
	rows.Close()
	for i := range orders {
		orders[i].Items, _ = loadOrderItems(h.DB, orders[i].ID)
	}
	if orders == nil {
		orders = []models.Order{}
	}
	writeJSON(w, http.StatusOK, orders)
}

func (h *AdminHandler) UpdateOrderStatus(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid order id")
		return
	}
	var body struct {
		Status string `json:"status"`
		Notes  string `json:"notes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON")
		return
	}

	validStatuses := map[string]bool{
		"pending": true, "confirmed": true, "crafting": true,
		"shipped": true, "delivered": true, "cancelled": true,
	}
	if !validStatuses[body.Status] {
		writeError(w, http.StatusBadRequest, "invalid status value")
		return
	}

	res, err := h.DB.Exec(
		`UPDATE orders SET status = ?, notes = COALESCE(NULLIF(?, ''), notes), updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
		body.Status, body.Notes, id,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update order")
		return
	}
	aff, _ := res.RowsAffected()
	if aff == 0 {
		writeError(w, http.StatusNotFound, "order not found")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{"id": id, "status": body.Status})
}

func (h *AdminHandler) ListInquiries(w http.ResponseWriter, r *http.Request) {
	rows, err := h.DB.Query(`
		SELECT id, name, company, phone, email, inquiry_type, quantity, budget_range, details, status, created_at
		FROM custom_inquiries ORDER BY id DESC
	`)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to load inquiries")
		return
	}
	defer rows.Close()

	var list []models.CustomInquiry
	for rows.Next() {
		var inq models.CustomInquiry
		if err := rows.Scan(
			&inq.ID, &inq.Name, &inq.Company, &inq.Phone, &inq.Email,
			&inq.InquiryType, &inq.Quantity, &inq.BudgetRange, &inq.Details, &inq.Status, &inq.CreatedAt,
		); err == nil {
			list = append(list, inq)
		}
	}
	if list == nil {
		list = []models.CustomInquiry{}
	}
	writeJSON(w, http.StatusOK, list)
}

func (h *AdminHandler) UpdateInquiryStatus(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid inquiry id")
		return
	}
	var body struct {
		Status string `json:"status"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON")
		return
	}
	_, err = h.DB.Exec(`UPDATE custom_inquiries SET status = ? WHERE id = ?`, body.Status, id)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update inquiry")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{"id": id, "status": body.Status})
}

func (h *AdminHandler) UpdateSettings(w http.ResponseWriter, r *http.Request) {
	var s models.StoreSettings
	if err := json.NewDecoder(r.Body).Decode(&s); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON")
		return
	}
	_, err := h.DB.Exec(`
		UPDATE store_settings SET
			brand_name = ?, announcement_text = ?, promo_strip_text = ?,
			whatsapp_number = ?, support_email = ?, store_address = ?,
			dhaka_shipping_fee = ?, outside_shipping_fee = ?, gift_wrap_fee = ?
		WHERE id = 1
	`,
		s.BrandName, s.AnnouncementText, s.PromoStripText,
		s.WhatsAppNumber, s.SupportEmail, s.StoreAddress,
		s.DhakaShippingFee, s.OutsideShippingFee, s.GiftWrapFee,
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update settings")
		return
	}
	writeJSON(w, http.StatusOK, s)
}

func (h *AdminHandler) UploadImage(w http.ResponseWriter, r *http.Request) {
	if err := r.ParseMultipartForm(10 << 20); err != nil {
		writeError(w, http.StatusBadRequest, "file too large or invalid form")
		return
	}
	file, header, err := r.FormFile("file")
	if err != nil {
		writeError(w, http.StatusBadRequest, "missing file field")
		return
	}
	defer file.Close()

	ext := strings.ToLower(filepath.Ext(header.Filename))
	switch ext {
	case ".jpg", ".jpeg", ".png", ".webp":
	default:
		writeError(w, http.StatusBadRequest, "only jpg, png, or webp images allowed")
		return
	}

	// Use Cloudinary permanent CDN storage when configured
	if h.Cfg.CloudinaryCloudName != "" && h.Cfg.CloudinaryAPIKey != "" && h.Cfg.CloudinaryAPISecret != "" {
		secureURL, err := h.uploadToCloudinary(file, header.Filename)
		if err != nil {
			writeError(w, http.StatusBadGateway, fmt.Sprintf("cloudinary upload failed: %v", err))
			return
		}
		writeJSON(w, http.StatusCreated, map[string]string{
			"url": secureURL,
		})
		return
	}

	if err := os.MkdirAll(h.Cfg.UploadDir, 0755); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to prepare upload dir")
		return
	}

	filename := fmt.Sprintf("upload-%d%s", time.Now().UnixNano(), ext)
	dstPath := filepath.Join(h.Cfg.UploadDir, filename)
	dst, err := os.Create(dstPath)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to save file")
		return
	}
	defer dst.Close()

	if _, err := io.Copy(dst, file); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to write file")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]string{
		"url": fmt.Sprintf("/uploads/%s", filename),
	})
}

func (h *AdminHandler) uploadToCloudinary(file io.Reader, filename string) (string, error) {
	ts := strconv.FormatInt(time.Now().Unix(), 10)
	folder := "shobdeal/products"

	// Cloudinary signature requires params sorted alphabetically: folder, timestamp
	signPayload := fmt.Sprintf("folder=%s&timestamp=%s%s", folder, ts, h.Cfg.CloudinaryAPISecret)
	sum := sha1.Sum([]byte(signPayload))
	signature := hex.EncodeToString(sum[:])

	var body bytes.Buffer
	writer := multipart.NewWriter(&body)

	part, err := writer.CreateFormFile("file", filename)
	if err != nil {
		return "", err
	}
	if _, err := io.Copy(part, file); err != nil {
		return "", err
	}
	_ = writer.WriteField("api_key", h.Cfg.CloudinaryAPIKey)
	_ = writer.WriteField("folder", folder)
	_ = writer.WriteField("timestamp", ts)
	_ = writer.WriteField("signature", signature)
	if err := writer.Close(); err != nil {
		return "", err
	}

	endpoint := fmt.Sprintf("https://api.cloudinary.com/v1_1/%s/image/upload", h.Cfg.CloudinaryCloudName)
	req, err := http.NewRequest(http.MethodPost, endpoint, &body)
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", writer.FormDataContentType())

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	respBytes, _ := io.ReadAll(resp.Body)
	var parsed struct {
		SecureURL string `json:"secure_url"`
		Error     *struct {
			Message string `json:"message"`
		} `json:"error"`
	}
	_ = json.Unmarshal(respBytes, &parsed)

	if resp.StatusCode >= 300 || parsed.SecureURL == "" {
		if parsed.Error != nil && parsed.Error.Message != "" {
			return "", fmt.Errorf("%s", parsed.Error.Message)
		}
		return "", fmt.Errorf("status %d", resp.StatusCode)
	}
	return parsed.SecureURL, nil
}

func (h *AdminHandler) ListJournalArticles(w http.ResponseWriter, r *http.Request) {
	rows, err := h.DB.Query(`
		SELECT id, slug, title, category, subcategory_label,
		       published_date, read_time, excerpt, image_url, related_product_slug,
		       sections_json, is_featured, is_most_read, is_published,
		       created_at, updated_at
		FROM journal_articles
		ORDER BY id DESC
	`)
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

func normalizeJournalPayload(a *models.JournalArticle) {
	a.Title = strings.TrimSpace(a.Title)
	if strings.TrimSpace(a.Slug) == "" {
		a.Slug = slugify(a.Title)
	} else {
		a.Slug = slugify(a.Slug)
	}
	if strings.TrimSpace(a.Category) == "" {
		a.Category = "Home Décor & Styling"
	}
	if strings.TrimSpace(a.SubcategoryLabel) == "" {
		a.SubcategoryLabel = a.Category
	}
	if strings.TrimSpace(a.Date) == "" {
		a.Date = time.Now().Format("January 2006")
	}
	if strings.TrimSpace(a.ReadTime) == "" {
		a.ReadTime = "4 min read"
	}
	if strings.TrimSpace(a.ImageURL) == "" {
		a.ImageURL = "/images/shobdeal/cover-gallery.jpg"
	}
	if a.Sections == nil {
		a.Sections = []models.JournalSection{}
	}
}

func boolInt(b bool) int {
	if b {
		return 1
	}
	return 0
}

func (h *AdminHandler) CreateJournalArticle(w http.ResponseWriter, r *http.Request) {
	var a models.JournalArticle
	if err := json.NewDecoder(r.Body).Decode(&a); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}
	if strings.TrimSpace(a.Title) == "" {
		writeError(w, http.StatusBadRequest, "title is required")
		return
	}
	normalizeJournalPayload(&a)
	sectionsJSON, _ := json.Marshal(a.Sections)

	id, err := h.DB.InsertID(`
		INSERT INTO journal_articles (
			slug, title, category, subcategory_label,
			published_date, read_time, excerpt, image_url, related_product_slug,
			sections_json, is_featured, is_most_read, is_published
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`,
		a.Slug, a.Title, a.Category, a.SubcategoryLabel,
		a.Date, a.ReadTime, a.Excerpt, a.ImageURL, strings.TrimSpace(a.RelatedProductSlug),
		string(sectionsJSON), boolInt(a.Featured), boolInt(a.MostRead), boolInt(a.Published),
	)
	if err != nil {
		writeError(w, http.StatusBadRequest, "failed to publish journal article (slug may already exist)")
		return
	}
	a.ID = id
	writeJSON(w, http.StatusCreated, a)
}

func (h *AdminHandler) UpdateJournalArticle(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid article id")
		return
	}
	var a models.JournalArticle
	if err := json.NewDecoder(r.Body).Decode(&a); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}
	if strings.TrimSpace(a.Title) == "" {
		writeError(w, http.StatusBadRequest, "title is required")
		return
	}
	normalizeJournalPayload(&a)
	sectionsJSON, _ := json.Marshal(a.Sections)

	res, err := h.DB.Exec(`
		UPDATE journal_articles SET
			slug = ?, title = ?, category = ?, subcategory_label = ?,
			published_date = ?, read_time = ?, excerpt = ?, image_url = ?, related_product_slug = ?,
			sections_json = ?, is_featured = ?, is_most_read = ?, is_published = ?,
			updated_at = CURRENT_TIMESTAMP
		WHERE id = ?
	`,
		a.Slug, a.Title, a.Category, a.SubcategoryLabel,
		a.Date, a.ReadTime, a.Excerpt, a.ImageURL, strings.TrimSpace(a.RelatedProductSlug),
		string(sectionsJSON), boolInt(a.Featured), boolInt(a.MostRead), boolInt(a.Published),
		id,
	)
	if err != nil {
		writeError(w, http.StatusBadRequest, "failed to update journal article")
		return
	}
	aff, _ := res.RowsAffected()
	if aff == 0 {
		writeError(w, http.StatusNotFound, "article not found")
		return
	}
	a.ID = id
	writeJSON(w, http.StatusOK, a)
}

func (h *AdminHandler) DeleteJournalArticle(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid article id")
		return
	}
	res, err := h.DB.Exec(`DELETE FROM journal_articles WHERE id = ?`, id)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to delete journal article")
		return
	}
	aff, _ := res.RowsAffected()
	if aff == 0 {
		writeError(w, http.StatusNotFound, "article not found")
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"deleted": true})
}
