package controllers

import (
	"net/http"
	"strconv"

	"arqui-soft-1/services"
	"github.com/gin-gonic/gin"
)

func CreateComentario(c *gin.Context) {
	alojamientoID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID inválido"})
		return
	}

	var req services.CreateComentarioRequest
	if err = c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID := c.GetUint("userID")
	userEmail := c.GetString("email")

	comentario, err := services.CreateComentario(userID, userEmail, uint(alojamientoID), req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, comentario)
}

func GetComentarios(c *gin.Context) {
	alojamientoID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID inválido"})
		return
	}

	comentarios, promedio, total, err := services.GetComentariosByAlojamiento(uint(alojamientoID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"comentarios": comentarios,
		"promedio":    promedio,
		"total":       total,
	})
}
