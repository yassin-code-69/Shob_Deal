package db

import (
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	_ "github.com/jackc/pgx/v5/stdlib"
	_ "modernc.org/sqlite"
)

// Open connects to Supabase PostgreSQL when databaseURL is non-empty,
// otherwise falls back to local SQLite at dbPath.
func Open(databaseURL, dbPath string) (*DB, error) {
	if strings.TrimSpace(databaseURL) != "" {
		raw, err := sql.Open("pgx", databaseURL)
		if err != nil {
			return nil, fmt.Errorf("open postgres: %w", err)
		}
		raw.SetMaxOpenConns(10)
		raw.SetMaxIdleConns(2)

		if err := raw.Ping(); err != nil {
			_ = raw.Close()
			return nil, fmt.Errorf("ping postgres: %w", err)
		}

		wrapped := &DB{DB: raw, IsPostgres: true}
		if err := migratePostgres(wrapped); err != nil {
			_ = raw.Close()
			return nil, fmt.Errorf("migrate postgres: %w", err)
		}
		return wrapped, nil
	}

	dir := filepath.Dir(dbPath)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return nil, fmt.Errorf("create db dir: %w", err)
	}

	raw, err := sql.Open("sqlite", dbPath+"?_pragma=journal_mode(WAL)&_pragma=foreign_keys(1)&_pragma=busy_timeout(5000)")
	if err != nil {
		return nil, fmt.Errorf("open sqlite: %w", err)
	}
	raw.SetMaxOpenConns(1)

	if err := raw.Ping(); err != nil {
		_ = raw.Close()
		return nil, fmt.Errorf("ping sqlite: %w", err)
	}

	wrapped := &DB{DB: raw, IsPostgres: false}
	if err := migrateSQLite(wrapped); err != nil {
		_ = raw.Close()
		return nil, fmt.Errorf("migrate sqlite: %w", err)
	}

	return wrapped, nil
}

func migratePostgres(conn *DB) error {
	schema := `
	CREATE TABLE IF NOT EXISTS admin_users (
		id BIGSERIAL PRIMARY KEY,
		email TEXT UNIQUE NOT NULL,
		password_hash TEXT NOT NULL,
		name TEXT NOT NULL,
		role TEXT NOT NULL DEFAULT 'owner',
		created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS categories (
		id BIGSERIAL PRIMARY KEY,
		name TEXT NOT NULL,
		slug TEXT UNIQUE NOT NULL,
		parent_slug TEXT NOT NULL DEFAULT '',
		description TEXT NOT NULL DEFAULT '',
		image_url TEXT NOT NULL DEFAULT '',
		sort_order INTEGER NOT NULL DEFAULT 0,
		created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS products (
		id BIGSERIAL PRIMARY KEY,
		title TEXT NOT NULL,
		slug TEXT UNIQUE NOT NULL,
		sku TEXT NOT NULL,
		category_slug TEXT NOT NULL,
		subcategory_slug TEXT NOT NULL DEFAULT '',
		subtitle TEXT NOT NULL DEFAULT '',
		description TEXT NOT NULL DEFAULT '',
		base_price INTEGER NOT NULL,
		compare_at_price INTEGER NOT NULL DEFAULT 0,
		badge TEXT NOT NULL DEFAULT '',
		images_json TEXT NOT NULL DEFAULT '[]',
		finishes_json TEXT NOT NULL DEFAULT '[]',
		sizes_json TEXT NOT NULL DEFAULT '[]',
		specs_json TEXT NOT NULL DEFAULT '[]',
		stock INTEGER NOT NULL DEFAULT 25,
		is_featured INTEGER NOT NULL DEFAULT 0,
		is_customizable INTEGER NOT NULL DEFAULT 1,
		is_active INTEGER NOT NULL DEFAULT 1,
		created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
		updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS orders (
		id BIGSERIAL PRIMARY KEY,
		order_code TEXT UNIQUE NOT NULL,
		customer_name TEXT NOT NULL,
		customer_phone TEXT NOT NULL,
		customer_email TEXT NOT NULL DEFAULT '',
		address TEXT NOT NULL,
		city TEXT NOT NULL DEFAULT 'Dhaka',
		delivery_zone TEXT NOT NULL DEFAULT 'inside_dhaka',
		payment_method TEXT NOT NULL DEFAULT 'cod',
		is_gift INTEGER NOT NULL DEFAULT 0,
		gift_wrap_color TEXT NOT NULL DEFAULT '',
		gift_occasion TEXT NOT NULL DEFAULT '',
		gift_message TEXT NOT NULL DEFAULT '',
		hide_price INTEGER NOT NULL DEFAULT 0,
		subtotal INTEGER NOT NULL,
		gift_wrap_fee INTEGER NOT NULL DEFAULT 0,
		shipping_fee INTEGER NOT NULL DEFAULT 100,
		total INTEGER NOT NULL,
		status TEXT NOT NULL DEFAULT 'pending',
		notes TEXT NOT NULL DEFAULT '',
		created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
		updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS order_items (
		id BIGSERIAL PRIMARY KEY,
		order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
		product_id BIGINT NOT NULL,
		product_slug TEXT NOT NULL,
		title TEXT NOT NULL,
		image_url TEXT NOT NULL DEFAULT '',
		finish TEXT NOT NULL DEFAULT '',
		size_label TEXT NOT NULL DEFAULT '',
		unit_price INTEGER NOT NULL,
		quantity INTEGER NOT NULL,
		custom_note TEXT NOT NULL DEFAULT ''
	);

	CREATE TABLE IF NOT EXISTS custom_inquiries (
		id BIGSERIAL PRIMARY KEY,
		name TEXT NOT NULL,
		company TEXT NOT NULL DEFAULT '',
		phone TEXT NOT NULL,
		email TEXT NOT NULL DEFAULT '',
		inquiry_type TEXT NOT NULL DEFAULT 'Corporate Gifting',
		quantity TEXT NOT NULL DEFAULT '',
		budget_range TEXT NOT NULL DEFAULT '',
		details TEXT NOT NULL DEFAULT '',
		status TEXT NOT NULL DEFAULT 'new',
		created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS store_settings (
		id INTEGER PRIMARY KEY CHECK (id = 1),
		brand_name TEXT NOT NULL,
		announcement_text TEXT NOT NULL,
		promo_strip_text TEXT NOT NULL,
		whatsapp_number TEXT NOT NULL,
		support_email TEXT NOT NULL,
		store_address TEXT NOT NULL,
		dhaka_shipping_fee INTEGER NOT NULL DEFAULT 100,
		outside_shipping_fee INTEGER NOT NULL DEFAULT 150,
		gift_wrap_fee INTEGER NOT NULL DEFAULT 60
	);

	CREATE TABLE IF NOT EXISTS journal_articles (
		id BIGSERIAL PRIMARY KEY,
		slug TEXT UNIQUE NOT NULL,
		title TEXT NOT NULL,
		category TEXT NOT NULL DEFAULT 'Home Décor & Styling',
		subcategory_label TEXT NOT NULL DEFAULT '',
		published_date TEXT NOT NULL DEFAULT '',
		read_time TEXT NOT NULL DEFAULT '4 min read',
		excerpt TEXT NOT NULL DEFAULT '',
		image_url TEXT NOT NULL DEFAULT '',
		related_product_slug TEXT NOT NULL DEFAULT '',
		sections_json TEXT NOT NULL DEFAULT '[]',
		is_featured INTEGER NOT NULL DEFAULT 0,
		is_most_read INTEGER NOT NULL DEFAULT 0,
		is_published INTEGER NOT NULL DEFAULT 1,
		created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
		updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
	);

	ALTER TABLE categories ADD COLUMN IF NOT EXISTS parent_slug TEXT NOT NULL DEFAULT '';
	ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory_slug TEXT NOT NULL DEFAULT '';

	CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_slug);
	CREATE INDEX IF NOT EXISTS idx_products_subcategory ON products(subcategory_slug);
	CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_slug);
	CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
	CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(order_code);
	CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
	CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
	CREATE INDEX IF NOT EXISTS idx_journal_published ON journal_articles(is_published);

	ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
	ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
	ALTER TABLE products ENABLE ROW LEVEL SECURITY;
	ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
	ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
	ALTER TABLE custom_inquiries ENABLE ROW LEVEL SECURITY;
	ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;
	ALTER TABLE journal_articles ENABLE ROW LEVEL SECURITY;
	`
	_, err := conn.DB.Exec(schema)
	return err
}

func migrateSQLite(conn *DB) error {
	schema := `
	CREATE TABLE IF NOT EXISTS admin_users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		email TEXT UNIQUE NOT NULL,
		password_hash TEXT NOT NULL,
		name TEXT NOT NULL,
		role TEXT NOT NULL DEFAULT 'owner',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS categories (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		slug TEXT UNIQUE NOT NULL,
		parent_slug TEXT NOT NULL DEFAULT '',
		description TEXT NOT NULL DEFAULT '',
		image_url TEXT NOT NULL DEFAULT '',
		sort_order INTEGER NOT NULL DEFAULT 0,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS products (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		title TEXT NOT NULL,
		slug TEXT UNIQUE NOT NULL,
		sku TEXT NOT NULL,
		category_slug TEXT NOT NULL,
		subcategory_slug TEXT NOT NULL DEFAULT '',
		subtitle TEXT NOT NULL DEFAULT '',
		description TEXT NOT NULL DEFAULT '',
		base_price INTEGER NOT NULL,
		compare_at_price INTEGER NOT NULL DEFAULT 0,
		badge TEXT NOT NULL DEFAULT '',
		images_json TEXT NOT NULL DEFAULT '[]',
		finishes_json TEXT NOT NULL DEFAULT '[]',
		sizes_json TEXT NOT NULL DEFAULT '[]',
		specs_json TEXT NOT NULL DEFAULT '[]',
		stock INTEGER NOT NULL DEFAULT 25,
		is_featured INTEGER NOT NULL DEFAULT 0,
		is_customizable INTEGER NOT NULL DEFAULT 1,
		is_active INTEGER NOT NULL DEFAULT 1,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS orders (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		order_code TEXT UNIQUE NOT NULL,
		customer_name TEXT NOT NULL,
		customer_phone TEXT NOT NULL,
		customer_email TEXT NOT NULL DEFAULT '',
		address TEXT NOT NULL,
		city TEXT NOT NULL DEFAULT 'Dhaka',
		delivery_zone TEXT NOT NULL DEFAULT 'inside_dhaka',
		payment_method TEXT NOT NULL DEFAULT 'cod',
		is_gift INTEGER NOT NULL DEFAULT 0,
		gift_wrap_color TEXT NOT NULL DEFAULT '',
		gift_occasion TEXT NOT NULL DEFAULT '',
		gift_message TEXT NOT NULL DEFAULT '',
		hide_price INTEGER NOT NULL DEFAULT 0,
		subtotal INTEGER NOT NULL,
		gift_wrap_fee INTEGER NOT NULL DEFAULT 0,
		shipping_fee INTEGER NOT NULL DEFAULT 100,
		total INTEGER NOT NULL,
		status TEXT NOT NULL DEFAULT 'pending',
		notes TEXT NOT NULL DEFAULT '',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS order_items (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
		product_id INTEGER NOT NULL,
		product_slug TEXT NOT NULL,
		title TEXT NOT NULL,
		image_url TEXT NOT NULL DEFAULT '',
		finish TEXT NOT NULL DEFAULT '',
		size_label TEXT NOT NULL DEFAULT '',
		unit_price INTEGER NOT NULL,
		quantity INTEGER NOT NULL,
		custom_note TEXT NOT NULL DEFAULT ''
	);

	CREATE TABLE IF NOT EXISTS custom_inquiries (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		company TEXT NOT NULL DEFAULT '',
		phone TEXT NOT NULL,
		email TEXT NOT NULL DEFAULT '',
		inquiry_type TEXT NOT NULL DEFAULT 'Corporate Gifting',
		quantity TEXT NOT NULL DEFAULT '',
		budget_range TEXT NOT NULL DEFAULT '',
		details TEXT NOT NULL DEFAULT '',
		status TEXT NOT NULL DEFAULT 'new',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS store_settings (
		id INTEGER PRIMARY KEY CHECK (id = 1),
		brand_name TEXT NOT NULL,
		announcement_text TEXT NOT NULL,
		promo_strip_text TEXT NOT NULL,
		whatsapp_number TEXT NOT NULL,
		support_email TEXT NOT NULL,
		store_address TEXT NOT NULL,
		dhaka_shipping_fee INTEGER NOT NULL DEFAULT 100,
		outside_shipping_fee INTEGER NOT NULL DEFAULT 150,
		gift_wrap_fee INTEGER NOT NULL DEFAULT 60
	);

	CREATE TABLE IF NOT EXISTS journal_articles (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		slug TEXT UNIQUE NOT NULL,
		title TEXT NOT NULL,
		category TEXT NOT NULL DEFAULT 'Home Décor & Styling',
		subcategory_label TEXT NOT NULL DEFAULT '',
		published_date TEXT NOT NULL DEFAULT '',
		read_time TEXT NOT NULL DEFAULT '4 min read',
		excerpt TEXT NOT NULL DEFAULT '',
		image_url TEXT NOT NULL DEFAULT '',
		related_product_slug TEXT NOT NULL DEFAULT '',
		sections_json TEXT NOT NULL DEFAULT '[]',
		is_featured INTEGER NOT NULL DEFAULT 0,
		is_most_read INTEGER NOT NULL DEFAULT 0,
		is_published INTEGER NOT NULL DEFAULT 1,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_slug);
	CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
	CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(order_code);
	CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
	CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
	CREATE INDEX IF NOT EXISTS idx_journal_published ON journal_articles(is_published);
	`
	_, err := conn.DB.Exec(schema)
	if err != nil {
		return err
	}
	if err := ensureSQLiteColumn(conn, "categories", "parent_slug", "TEXT NOT NULL DEFAULT ''"); err != nil {
		return err
	}
	if err := ensureSQLiteColumn(conn, "products", "subcategory_slug", "TEXT NOT NULL DEFAULT ''"); err != nil {
		return err
	}
	_, _ = conn.DB.Exec(`CREATE INDEX IF NOT EXISTS idx_products_subcategory ON products(subcategory_slug); CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_slug);`)
	return nil
}

func ensureSQLiteColumn(conn *DB, table, column, def string) error {
	rows, err := conn.DB.Query(fmt.Sprintf("PRAGMA table_info(%s)", table))
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var cid int
		var name, ctype string
		var notnull int
		var dflt sql.NullString
		var pk int
		if err := rows.Scan(&cid, &name, &ctype, &notnull, &dflt, &pk); err == nil {
			if name == column {
				return nil
			}
		}
	}
	_, err = conn.DB.Exec(fmt.Sprintf("ALTER TABLE %s ADD COLUMN %s %s", table, column, def))
	return err
}
