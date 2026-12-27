package handlers

import (
	"crypto/rand"
	"encoding/json"
	"fmt"
	"math/big"
	"net/http"
	"regexp"
	"strings"
	"time"

	"shobdeal-backend/internal/db"
	"shobdeal-backend/internal/models"
)

func writeJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

var nonAlnumRegex = regexp.MustCompile(`[^a-z0-9]+`)

func slugify(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	s = nonAlnumRegex.ReplaceAllString(s, "-")
	return strings.Trim(s, "-")
}

func generateOrderCode() string {
	n, err := rand.Int(rand.Reader, big.NewInt(9000))
	num := int64(1000)
	if err == nil {
		num += n.Int64()
	}
	return fmt.Sprintf("SD-%s-%04d", time.Now().Format("0601"), num)
}

func scanProduct(rows interface {
	Scan(dest ...interface{}) error
}) (models.Product, error) {
	var p models.Product
	var imgsJSON, finishesJSON, sizesJSON, specsJSON string
	var featInt, customInt, activeInt int

	err := rows.Scan(
		&p.ID, &p.Title, &p.Slug, &p.SKU, &p.CategorySlug, &p.SubcategorySlug,
		&p.Subtitle, &p.Description, &p.BasePrice, &p.CompareAtPrice, &p.Badge,
		&imgsJSON, &finishesJSON, &sizesJSON, &specsJSON,
		&p.Stock, &featInt, &customInt, &activeInt,
		&p.CreatedAt, &p.UpdatedAt, &p.CategoryName, &p.SubcategoryName,
	)
	if err != nil {
		return p, err
	}

	p.IsFeatured = featInt == 1
	p.IsCustomizable = customInt == 1
	p.IsActive = activeInt == 1

	_ = json.Unmarshal([]byte(imgsJSON), &p.Images)
	_ = json.Unmarshal([]byte(finishesJSON), &p.Finishes)
	_ = json.Unmarshal([]byte(sizesJSON), &p.Sizes)
	_ = json.Unmarshal([]byte(specsJSON), &p.Specs)

	if p.Images == nil {
		p.Images = []string{}
	}
	if p.Finishes == nil {
		p.Finishes = []string{}
	}
	if p.Sizes == nil {
		p.Sizes = []models.SizeOption{}
	}
	if p.Specs == nil {
		p.Specs = []string{}
	}
	return p, nil
}

func loadOrderItems(conn *db.DB, orderID int64) ([]models.OrderItem, error) {
	rows, err := conn.Query(`
		SELECT id, order_id, product_id, product_slug, title, image_url,
		       finish, size_label, unit_price, quantity, custom_note
		FROM order_items WHERE order_id = ?
	`, orderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var items []models.OrderItem
	for rows.Next() {
		var it models.OrderItem
		if err := rows.Scan(
			&it.ID, &it.OrderID, &it.ProductID, &it.ProductSlug, &it.Title, &it.ImageURL,
			&it.Finish, &it.SizeLabel, &it.UnitPrice, &it.Quantity, &it.CustomNote,
		); err != nil {
			return nil, err
		}
		items = append(items, it)
	}
	if items == nil {
		items = []models.OrderItem{}
	}
	return items, nil
}

func scanJournalArticle(rows interface {
	Scan(dest ...interface{}) error
}) (models.JournalArticle, error) {
	var a models.JournalArticle
	var sectionsJSON string
	var featInt, mostReadInt, pubInt int

	err := rows.Scan(
		&a.ID, &a.Slug, &a.Title, &a.Category, &a.SubcategoryLabel,
		&a.Date, &a.ReadTime, &a.Excerpt, &a.ImageURL, &a.RelatedProductSlug,
		&sectionsJSON, &featInt, &mostReadInt, &pubInt,
		&a.CreatedAt, &a.UpdatedAt,
	)
	if err != nil {
		return a, err
	}

	a.Featured = featInt == 1
	a.MostRead = mostReadInt == 1
	a.Published = pubInt == 1
	_ = json.Unmarshal([]byte(sectionsJSON), &a.Sections)
	if a.Sections == nil {
		a.Sections = []models.JournalSection{}
	}
	return a, nil
}
