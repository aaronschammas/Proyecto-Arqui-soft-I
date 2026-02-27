package config

import (
	"log"

	"arqui-soft-1/models"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func ConnectMySQL() {
	dsn := Get("MYSQL_DSN")
	if dsn == "" {
		log.Fatal("MYSQL_DSN no configurado en .env")
	}

	db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Silent),
	})
	if err != nil {
		log.Fatal("Error conectando a MySQL: ", err)
	}

	if err = db.AutoMigrate(
		&models.User{},
		&models.Alojamiento{},
		&models.Reserva{},
		&models.Comentario{},
	); err != nil {
		log.Fatal("Error en AutoMigrate: ", err)
	}

	DB = db
	log.Println("MySQL conectado y migrado correctamente")
}
