package middleware

import (
	"os"
	"strings"

	"github.com/gin-gonic/gin"
)

// CORS sets CORS headers. Allowed origins come from CORS_ALLOWED_ORIGINS (comma separated).
// In release mode or when an explicit origin list is configured, only listed origins are allowed.
func CORS(mode string) gin.HandlerFunc {
	allowed := AllowedOrigins(os.Getenv("CORS_ALLOWED_ORIGINS"))
	envMode := os.Getenv("PETSHOP_SERVER_MODE")
	if envMode == "" {
		envMode = mode
	}
	release := envMode == "release" || os.Getenv("GIN_MODE") == "release"
	allowAll := !release && (len(allowed) == 0 || (len(allowed) == 1 && allowed[0] == "*"))
	allowedSet := map[string]bool{}
	for _, o := range allowed {
		o = strings.TrimSpace(o)
		if o != "" && o != "*" {
			allowedSet[o] = true
		}
	}
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if allowAll {
			c.Header("Access-Control-Allow-Origin", "*")
		} else if origin != "" && allowedSet[origin] {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Vary", "Origin")
		}
		c.Header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,PATCH,OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Authorization,Content-Type,X-Requested-With")
		if !allowAll {
			c.Header("Access-Control-Allow-Credentials", "true")
		}
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	}
}

// AllowedOrigins can be used later to restrict origins; kept for compatibility.
func AllowedOrigins(origins string) []string {
	origins = strings.TrimSpace(origins)
	if origins == "" {
		return nil
	}
	return strings.Split(origins, ",")
}
