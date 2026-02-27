package models

import "time"

type Alojamiento struct {
	ID          uint      `gorm:"primaryKey;autoIncrement"       json:"id"`
	GestorID    uint      `gorm:"not null;index"                 json:"gestor_id"`
	Nombre      string    `gorm:"type:varchar(255);not null"     json:"nombre"`
	Ciudad      string    `gorm:"type:varchar(100);not null"     json:"ciudad"`
	PrecioNoche float64   `gorm:"not null"                       json:"precio_noche"`
	Disponible  bool      `gorm:"default:true"                   json:"disponible"`
	Capacidad   int       `gorm:"not null;default:1"              json:"capacidad"`
	MongoID     string    `gorm:"type:varchar(24)"               json:"mongo_id"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type AlojamientoDetalle struct {
	AlojamientoID uint     `bson:"alojamiento_id" json:"alojamiento_id"`
	Fotos         []string `bson:"fotos"          json:"fotos"`
	Direccion     string   `bson:"direccion"      json:"direccion"`
	Ciudad        string   `bson:"ciudad"         json:"ciudad"`
	Amenities     []string `bson:"amenities"      json:"amenities"`
}

type AlojamientoResponse struct {
	Alojamiento
	AlojamientoDetalle
}
