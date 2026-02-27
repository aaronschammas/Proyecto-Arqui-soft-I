package controllers

import (
	"net/http"
	"strconv"

	"arqui-soft-1/services"
	"github.com/gin-gonic/gin"
)

func GestorCreateAlojamiento(c *gin.Context) {
	gestorID := c.GetUint("userID")

	var req services.CreateAlojamientoRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	alojamiento, err := services.CreateAlojamiento(gestorID, req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, alojamiento)
}

func GestorUpdateAlojamiento(c *gin.Context) {
	gestorID := c.GetUint("userID")

	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID inválido"})
		return
	}

	var req services.UpdateAlojamientoRequest
	if err = c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err = services.UpdateAlojamiento(uint(id), gestorID, req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"mensaje": "alojamiento actualizado correctamente"})
}

func GestorDeleteAlojamiento(c *gin.Context) {
	gestorID := c.GetUint("userID")

	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID inválido"})
		return
	}

	if err = services.DeleteAlojamiento(uint(id), gestorID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"mensaje": "alojamiento eliminado correctamente"})
}

func GestorGetAlojamientos(c *gin.Context) {
	gestorID := c.GetUint("userID")

	alojamientos, err := services.GetAlojamientosByGestor(gestorID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, alojamientos)
}
