package middleware

import (
	"net/http"

	"arqui-soft-1/models"
	"github.com/gin-gonic/gin"
)

func RequireRole(roles ...models.Role) gin.HandlerFunc {
	return func(c *gin.Context) {
		role := models.Role(c.GetString("role"))
		activeMode := models.Role(c.GetString("activeMode"))

		if role == models.RoleSuper {
			if len(roles) == 0 {
				c.Next()
				return
			}
			for _, r := range roles {
				if r == activeMode {
					c.Next()
					return
				}
			}
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "modo de super cuenta incorrecto para esta acción"})
			return
		}

		for _, r := range roles {
			if r == role {
				c.Next()
				return
			}
		}

		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "acceso denegado"})
	}
}
