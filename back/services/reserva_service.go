package services

import (
	"errors"
	"fmt"
	"time"

	"arqui-soft-1/config"
	"arqui-soft-1/models"
)

type CreateReservaRequest struct {
	AlojamientoID uint   `json:"alojamiento_id" binding:"required"`
	FechaInicio   string `json:"fecha_inicio"   binding:"required"`
	FechaFin      string `json:"fecha_fin"      binding:"required"`
}

const layoutFecha = "2006-01-02"

func CreateReserva(clienteID uint, req CreateReservaRequest) (*models.Reserva, error) {
	inicio, err := time.Parse(layoutFecha, req.FechaInicio)
	if err != nil {
		return nil, errors.New("formato de fecha_inicio inválido (use YYYY-MM-DD)")
	}

	fin, err := time.Parse(layoutFecha, req.FechaFin)
	if err != nil {
		return nil, errors.New("formato de fecha_fin inválido (use YYYY-MM-DD)")
	}

	if !fin.After(inicio) {
		return nil, errors.New("fecha_fin debe ser posterior a fecha_inicio")
	}

	var alojamiento models.Alojamiento
	if err = config.DB.Where("id = ? AND disponible = ?", req.AlojamientoID, true).First(&alojamiento).Error; err != nil {
		return nil, errors.New("alojamiento no disponible o no encontrado")
	}

	var reservasSolapadas int64
	config.DB.Model(&models.Reserva{}).Where(
		"alojamiento_id = ? AND estado = ? AND fecha_inicio < ? AND fecha_fin > ?",
		req.AlojamientoID, models.EstadoActiva, fin, inicio,
	).Count(&reservasSolapadas)

	if int(reservasSolapadas) >= alojamiento.Capacidad {
		if alojamiento.Capacidad == 1 {
			return nil, errors.New("el alojamiento ya tiene una reserva para esas fechas")
		}
		return nil, fmt.Errorf("no hay disponibilidad: el alojamiento tiene %d reservas activas para esas fechas (capacidad máxima: %d)", reservasSolapadas, alojamiento.Capacidad)
	}

	reserva := &models.Reserva{
		ClienteID:     clienteID,
		AlojamientoID: req.AlojamientoID,
		FechaInicio:   inicio,
		FechaFin:      fin,
		Estado:        models.EstadoActiva,
	}

	if err = config.DB.Create(reserva).Error; err != nil {
		return nil, errors.New("error al crear la reserva")
	}

	return reserva, nil
}

func GetReservasByCliente(clienteID uint) ([]models.Reserva, error) {
	var reservas []models.Reserva
	err := config.DB.Where("cliente_id = ?", clienteID).Order("created_at desc").Find(&reservas).Error
	return reservas, err
}

func CancelReserva(reservaID, clienteID uint) error {
	var reserva models.Reserva
	if err := config.DB.Where("id = ? AND cliente_id = ?", reservaID, clienteID).First(&reserva).Error; err != nil {
		return errors.New("reserva no encontrada o sin permiso")
	}

	if reserva.Estado == models.EstadoCancelada {
		return errors.New("la reserva ya está cancelada")
	}

	return config.DB.Model(&reserva).Update("estado", models.EstadoCancelada).Error
}
