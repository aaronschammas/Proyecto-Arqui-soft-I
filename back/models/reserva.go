package models

import "time"

type EstadoReserva string

const (
	EstadoActiva    EstadoReserva = "activa"
	EstadoCancelada EstadoReserva = "cancelada"
)

type Reserva struct {
	ID            uint          `gorm:"primaryKey;autoIncrement"           json:"id"`
	ClienteID     uint          `gorm:"not null;index"                     json:"cliente_id"`
	AlojamientoID uint          `gorm:"not null"                           json:"alojamiento_id"`
	FechaInicio   time.Time     `gorm:"not null"                           json:"fecha_inicio"`
	FechaFin      time.Time     `gorm:"not null"                           json:"fecha_fin"`
	Estado        EstadoReserva `gorm:"type:varchar(20);not null;default:'activa'" json:"estado"`
	CreatedAt     time.Time     `json:"created_at"`
}
