package main

import (
	"log"

	"arqui-soft-1/config"
	router "arqui-soft-1/map"
	"arqui-soft-1/seeder"

	"github.com/gin-gonic/gin"
)

func main() {
	config.Load()
	config.ConnectMySQL()
	config.ConnectMongo()

	seeder.Run()

	r := gin.Default()
	router.Register(r)

	port := config.Get("PORT")
	if port == "" {
		port = "8080"
	}

	if err := r.Run(":" + port); err != nil {
		log.Fatal("Error al iniciar el servidor: ", err)
	}
}
