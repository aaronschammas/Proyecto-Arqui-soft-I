package controllers

import (
	"net/http"
	"strconv"

	"arqui-soft-1/services"
	"github.com/gin-gonic/gin"
)

func GetAlojamientos(c *gin.Context) {
	filtros := services.FiltrosAlojamiento{
		Ciudad:      c.Query("ciudad"),
		FechaInicio: c.Query("fecha_inicio"),
		FechaFin:    c.Query("fecha_fin"),
	}

	if precioMax := c.Query("precio_max"); precioMax != "" {
		if val, err := strconv.ParseFloat(precioMax, 64); err == nil {
			filtros.PrecioMax = val
		}
	}

	if valoracionMin := c.Query("valoracion_min"); valoracionMin != "" {
		if val, err := strconv.ParseFloat(valoracionMin, 64); err == nil {
			filtros.ValoracionMin = val
		}
	}

	alojamientos, err := services.GetAlojamientos(filtros)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, alojamientos)
}

func GetAlojamientoByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID inválido"})
		return
	}

	alojamiento, err := services.GetAlojamientoByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, alojamiento)
}
