package main

import (
	"log"
	"net/http"
	"os"

	"shobdeal-backend/internal/auth"
	"shobdeal-backend/internal/config"
	"shobdeal-backend/internal/db"
	"shobdeal-backend/internal/handlers"
)

func main() {
	cfg := config.Load()

	conn, err := db.Open(cfg.DatabaseURL, cfg.DBPath)
	if err != nil {
		log.Fatalf("database init failed: %v", err)
	}
	defer conn.Close()
	if conn.IsPostgres {
		log.Printf("Connected to PostgreSQL database (DATABASE_URL)")
	} else {
		log.Printf("Connected to local SQLite database (%s)", cfg.DBPath)
	}

	if err := db.Seed(conn, cfg); err != nil {
		log.Fatalf("database seed failed: %v", err)
	}

	if err := os.MkdirAll(cfg.UploadDir, 0755); err != nil {
		log.Fatalf("upload dir init failed: %v", err)
	}

	pub := &handlers.PublicHandler{DB: conn}
	adm := &handlers.AdminHandler{DB: conn, Cfg: cfg}

	mux := http.NewServeMux()

	// Static uploads
	mux.Handle("GET /uploads/", http.StripPrefix("/uploads/", http.FileServer(http.Dir(cfg.UploadDir))))

	// Public API routes
	mux.HandleFunc("GET /api/health", pub.Health)
	mux.HandleFunc("GET /api/settings", pub.GetSettings)
	mux.HandleFunc("GET /api/categories", pub.ListCategories)
	mux.HandleFunc("GET /api/products", pub.ListProducts)
	mux.HandleFunc("GET /api/products/{slug}", pub.GetProduct)
	mux.HandleFunc("GET /api/journal", pub.ListJournalArticles)
	mux.HandleFunc("GET /api/journal/{slug}", pub.GetJournalArticle)
	mux.HandleFunc("POST /api/orders", pub.CreateOrder)
	mux.HandleFunc("GET /api/orders/track", pub.TrackOrder)
	mux.HandleFunc("POST /api/inquiries", pub.CreateInquiry)

	// Admin Auth
	mux.HandleFunc("POST /api/admin/login", adm.Login)
	mux.HandleFunc("GET /api/admin/me", auth.RequireAdmin(cfg.JWTSecret, adm.Me))
	mux.HandleFunc("POST /api/admin/change-password", auth.RequireAdmin(cfg.JWTSecret, adm.ChangePassword))

	// Admin Dashboard & Management
	mux.HandleFunc("GET /api/admin/stats", auth.RequireAdmin(cfg.JWTSecret, adm.DashboardStats))
	mux.HandleFunc("GET /api/admin/products", auth.RequireAdmin(cfg.JWTSecret, adm.ListProducts))
	mux.HandleFunc("POST /api/admin/products", auth.RequireAdmin(cfg.JWTSecret, adm.CreateProduct))
	mux.HandleFunc("PUT /api/admin/products/{id}", auth.RequireAdmin(cfg.JWTSecret, adm.UpdateProduct))
	mux.HandleFunc("DELETE /api/admin/products/{id}", auth.RequireAdmin(cfg.JWTSecret, adm.DeleteProduct))
	mux.HandleFunc("POST /api/admin/categories", auth.RequireAdmin(cfg.JWTSecret, adm.CreateCategory))
	mux.HandleFunc("DELETE /api/admin/categories/{id}", auth.RequireAdmin(cfg.JWTSecret, adm.DeleteCategory))
	mux.HandleFunc("GET /api/admin/journal", auth.RequireAdmin(cfg.JWTSecret, adm.ListJournalArticles))
	mux.HandleFunc("POST /api/admin/journal", auth.RequireAdmin(cfg.JWTSecret, adm.CreateJournalArticle))
	mux.HandleFunc("PUT /api/admin/journal/{id}", auth.RequireAdmin(cfg.JWTSecret, adm.UpdateJournalArticle))
	mux.HandleFunc("DELETE /api/admin/journal/{id}", auth.RequireAdmin(cfg.JWTSecret, adm.DeleteJournalArticle))
	mux.HandleFunc("GET /api/admin/orders", auth.RequireAdmin(cfg.JWTSecret, adm.ListOrders))
	mux.HandleFunc("PATCH /api/admin/orders/{id}/status", auth.RequireAdmin(cfg.JWTSecret, adm.UpdateOrderStatus))
	mux.HandleFunc("GET /api/admin/inquiries", auth.RequireAdmin(cfg.JWTSecret, adm.ListInquiries))
	mux.HandleFunc("PATCH /api/admin/inquiries/{id}/status", auth.RequireAdmin(cfg.JWTSecret, adm.UpdateInquiryStatus))
	mux.HandleFunc("PUT /api/admin/settings", auth.RequireAdmin(cfg.JWTSecret, adm.UpdateSettings))
	mux.HandleFunc("POST /api/admin/upload", auth.RequireAdmin(cfg.JWTSecret, adm.UploadImage))

	handler := withCORS(cfg.CORSOrigin, mux)
	log.Printf("ShobDeal Go API listening on http://localhost:%s (admin: %s)", cfg.Port, cfg.AdminEmail)
	if err := http.ListenAndServe(":"+cfg.Port, handler); err != nil {
		log.Fatalf("server error: %v", err)
	}
}

func withCORS(allowedOrigin string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if origin == "" {
			origin = allowedOrigin
		}
		w.Header().Set("Access-Control-Allow-Origin", origin)
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Credentials", "true")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
