package config

import (
	"context"
	"log"
	"time"

	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

var MongoDB *mongo.Database

func ConnectMongo() {
	uri := Get("MONGO_URI")
	dbName := Get("MONGO_DB_NAME")

	if uri == "" || dbName == "" {
		log.Fatal("MONGO_URI o MONGO_DB_NAME no configurados")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	client, err := mongo.Connect(ctx, options.Client().ApplyURI(uri))
	if err != nil {
		log.Fatal("Error conectando a MongoDB: ", err)
	}

	if err = client.Ping(ctx, nil); err != nil {
		log.Fatal("MongoDB no responde al ping: ", err)
	}

	MongoDB = client.Database(dbName)
	log.Println("MongoDB conectado correctamente")
}
