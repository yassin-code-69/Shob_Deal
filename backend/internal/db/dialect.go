package db

import (
	"database/sql"
	"strconv"
	"strings"
)

// DB wraps *sql.DB so the exact same repository queries work seamlessly on both
// local SQLite (? placeholders) and Supabase PostgreSQL ($1, $2, ... placeholders).
type DB struct {
	*sql.DB
	IsPostgres bool
}

// Tx wraps *sql.Tx with the same placeholder rebinding behavior.
type Tx struct {
	*sql.Tx
	IsPostgres bool
}

func rebind(query string, isPostgres bool) string {
	if !isPostgres || !strings.Contains(query, "?") {
		return query
	}
	var b strings.Builder
	b.Grow(len(query) + 16)
	idx := 1
	inSingleQuote := false
	for i := 0; i < len(query); i++ {
		ch := query[i]
		if ch == '\'' {
			inSingleQuote = !inSingleQuote
			b.WriteByte(ch)
			continue
		}
		if ch == '?' && !inSingleQuote {
			b.WriteByte('$')
			b.WriteString(strconv.Itoa(idx))
			idx++
			continue
		}
		b.WriteByte(ch)
	}
	return b.String()
}

func (d *DB) BeginTxCompat() (*Tx, error) {
	tx, err := d.DB.Begin()
	if err != nil {
		return nil, err
	}
	return &Tx{Tx: tx, IsPostgres: d.IsPostgres}, nil
}

func (d *DB) Query(query string, args ...any) (*sql.Rows, error) {
	return d.DB.Query(rebind(query, d.IsPostgres), args...)
}

func (d *DB) QueryRow(query string, args ...any) *sql.Row {
	return d.DB.QueryRow(rebind(query, d.IsPostgres), args...)
}

func (d *DB) Exec(query string, args ...any) (sql.Result, error) {
	return d.DB.Exec(rebind(query, d.IsPostgres), args...)
}

func (d *DB) InsertID(query string, args ...any) (int64, error) {
	if d.IsPostgres {
		var id int64
		q := rebind(strings.TrimSpace(query)+" RETURNING id", true)
		err := d.DB.QueryRow(q, args...).Scan(&id)
		return id, err
	}
	res, err := d.DB.Exec(query, args...)
	if err != nil {
		return 0, err
	}
	return res.LastInsertId()
}

func (t *Tx) Query(query string, args ...any) (*sql.Rows, error) {
	return t.Tx.Query(rebind(query, t.IsPostgres), args...)
}

func (t *Tx) QueryRow(query string, args ...any) *sql.Row {
	return t.Tx.QueryRow(rebind(query, t.IsPostgres), args...)
}

func (t *Tx) Exec(query string, args ...any) (sql.Result, error) {
	return t.Tx.Exec(rebind(query, t.IsPostgres), args...)
}

func (t *Tx) InsertID(query string, args ...any) (int64, error) {
	if t.IsPostgres {
		var id int64
		q := rebind(strings.TrimSpace(query)+" RETURNING id", true)
		err := t.Tx.QueryRow(q, args...).Scan(&id)
		return id, err
	}
	res, err := t.Tx.Exec(query, args...)
	if err != nil {
		return 0, err
	}
	return res.LastInsertId()
}
