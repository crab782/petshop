package middleware

import (
	"github.com/gin-gonic/gin"
)

// IsOwnerOrAdmin returns true if the caller is admin or owns the resource (ownerID == identity.UserID).
func IsOwnerOrAdmin(c *gin.Context, ownerID uint) bool {
	id, ok := GetIdentity(c)
	if !ok {
		return false
	}
	if id.UserType == "admin" || id.Role == "admin" {
		return true
	}
	return id.UserID != 0 && id.UserID == ownerID
}