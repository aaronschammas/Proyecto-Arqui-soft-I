package controllers

import (
	"net/http"

	"arqui-soft-1/config"
	"arqui-soft-1/models"
	"github.com/gin-gonic/gin"
)

func DiagnosticoUsuarios(c *gin.Context) {
	var usuarios []models.User
	config.DB.Select("id, email, role, created_at").Find(&usuarios)
	c.JSON(http.StatusOK, gin.H{
		"total":    len(usuarios),
		"usuarios": usuarios,
	})
}
