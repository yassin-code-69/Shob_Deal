package config

import (
	"os"
)

type Config struct {
	Port                string
	DatabaseURL         string
	DBPath              string
	JWTSecret           string
	CORSOrigin          string
	UploadDir           string
	AdminEmail          string
	AdminPass           string
	CloudinaryCloudName string
	CloudinaryAPIKey    string
	CloudinaryAPISecret string
}

func Load() Config {
	return Config{
		Port:                getEnv("PORT", "8080"),
		DatabaseURL:         os.Getenv("DATABASE_URL"),
		DBPath:              getEnv("DB_PATH", "./data/shobdeal.db"),
		JWTSecret:           getEnv("JWT_SECRET", "shobdeal-editorial-luxury-secret-key-2026"),
		CORSOrigin:          getEnv("CORS_ORIGIN", "http://localhost:3000"),
		UploadDir:           getEnv("UPLOAD_DIR", "./uploads"),
		AdminEmail:          getEnv("ADMIN_EMAIL", "admin@shobdeal.bd"),
		AdminPass:           getEnv("ADMIN_PASSWORD", "ShobDeal@2026"),
		CloudinaryCloudName: os.Getenv("CLOUDINARY_CLOUD_NAME"),
		CloudinaryAPIKey:    os.Getenv("CLOUDINARY_API_KEY"),
		CloudinaryAPISecret: os.Getenv("CLOUDINARY_API_SECRET"),
	}
}

func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}
