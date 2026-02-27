package controllers

import (
	"net/http"
	"strconv"

	"arqui-soft-1/services"
	"github.com/gin-gonic/gin"
)

func CreateReserva(c *gin.Context) {
	clienteID := c.GetUint("userID")

	var req services.CreateReservaRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	reserva, err := services.CreateReserva(clienteID, req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, reserva)
}

func GetMisReservas(c *gin.Context) {
	clienteID := c.GetUint("userID")

	reservas, err := services.GetReservasByCliente(clienteID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, reservas)
}

func CancelReserva(c *gin.Context) {
	clienteID := c.GetUint("userID")

	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID inválido"})
		return
	}

	if err = services.CancelReserva(uint(id), clienteID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"mensaje": "reserva cancelada correctamente"})
}
