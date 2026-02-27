package models

import "time"

type Role string

const (
	RoleCliente Role = "cliente"
	RoleGestor  Role = "gestor"
	RoleSuper   Role = "super"
)

type User struct {
	ID        uint      `gorm:"primaryKey;autoIncrement"        json:"id"`
	Email     string    `gorm:"type:varchar(255);uniqueIndex;not null" json:"email"`
	Password  string    `gorm:"type:varchar(255);not null"      json:"-"`
	Role      Role      `gorm:"type:varchar(20);not null;default:'cliente'" json:"role"`
	CreatedAt time.Time `json:"created_at"`
}
