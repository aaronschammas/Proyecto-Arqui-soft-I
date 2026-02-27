package controllers

import (
	"net/http"

	"arqui-soft-1/models"
	"arqui-soft-1/utils"
	"github.com/gin-gonic/gin"
)

func SwitchMode(c *gin.Context) {
	role := models.Role(c.GetString("role"))
	if role != models.RoleSuper {
		c.JSON(http.StatusForbidden, gin.H{"error": "solo la super cuenta puede cambiar de modo"})
		return
	}

	currentMode := c.GetString("activeMode")

	newMode := string(models.RoleCliente)
	if currentMode == string(models.RoleCliente) {
		newMode = string(models.RoleGestor)
	}

	user := &models.User{
		ID:    c.GetUint("userID"),
		Email: c.GetString("email"),
		Role:  models.RoleSuper,
	}

	newToken, err := utils.GenerateAccessToken(user, newMode)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "error generando token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"active_mode":  newMode,
		"access_token": newToken,
	})
}
