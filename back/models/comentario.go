package models

import "time"

type Comentario struct {
	ID            uint      `gorm:"primaryKey;autoIncrement"       json:"id"`
	UserID        uint      `gorm:"not null;index"                 json:"user_id"`
	AlojamientoID uint      `gorm:"not null;index"                 json:"alojamiento_id"`
	Texto         string    `gorm:"type:text;not null"             json:"texto"`
	Valoracion    int       `gorm:"not null"                       json:"valoracion"`
	UserEmail     string    `gorm:"type:varchar(255)"              json:"user_email"`
	CreatedAt     time.Time `json:"created_at"`
}
