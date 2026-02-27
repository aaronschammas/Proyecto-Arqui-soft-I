package seeder

import (
	"context"
	"log"
	"time"

	"arqui-soft-1/config"
	"arqui-soft-1/models"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"golang.org/x/crypto/bcrypt"
)

func Run() {
	if yaCorrio() {
		log.Println("Seeder: datos de prueba ya presentes, se omite la carga inicial")
		return
	}

	log.Println("Seeder: cargando datos de prueba...")

	usuarios := crearUsuarios()
	log.Printf("Seeder: %d usuarios creados", len(usuarios))

	alojamientos := crearAlojamientos(usuarios)
	log.Printf("Seeder: %d alojamientos creados", len(alojamientos))

	crearReservas(usuarios, alojamientos)
	log.Println("Seeder: reservas creadas")

	log.Println("Seeder: carga inicial completada correctamente")
}

func yaCorrio() bool {
	var count int64
	config.DB.Model(&models.User{}).Where("email = ?", "super@stayhub.com").Count(&count)
	return count > 0
}

func hashPass(password string) string {
	hashed, _ := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(hashed)
}

func crearUsuarios() []models.User {
	usuarios := []models.User{
		{Email: "super@stayhub.com",    Password: hashPass("super123"),   Role: models.RoleSuper},
		{Email: "gestor1@stayhub.com",  Password: hashPass("gestor123"),  Role: models.RoleGestor},
		{Email: "gestor2@stayhub.com",  Password: hashPass("gestor123"),  Role: models.RoleGestor},
		{Email: "gestor3@stayhub.com",  Password: hashPass("gestor123"),  Role: models.RoleGestor},
		{Email: "cliente1@stayhub.com", Password: hashPass("cliente123"), Role: models.RoleCliente},
		{Email: "cliente2@stayhub.com", Password: hashPass("cliente123"), Role: models.RoleCliente},
		{Email: "cliente3@stayhub.com", Password: hashPass("cliente123"), Role: models.RoleCliente},
		{Email: "cliente4@stayhub.com", Password: hashPass("cliente123"), Role: models.RoleCliente},
		{Email: "cliente5@stayhub.com", Password: hashPass("cliente123"), Role: models.RoleCliente},
		{Email: "cliente6@stayhub.com", Password: hashPass("cliente123"), Role: models.RoleCliente},
	}

	for i := range usuarios {
		if err := config.DB.Create(&usuarios[i]).Error; err != nil {
			log.Printf("Seeder: error creando usuario %s: %v", usuarios[i].Email, err)
		}
	}

	return usuarios
}

type datosDetalle struct {
	Nombre     string
	Precio     float64
	Disponible bool
	Capacidad  int
	Fotos      []string
	Direccion  string
	Ciudad     string
	Amenities  []string
}

func crearAlojamientos(usuarios []models.User) []models.Alojamiento {
	gestores := []models.User{}
	for _, u := range usuarios {
		if u.Role == models.RoleGestor {
			gestores = append(gestores, u)
		}
	}

	datos := []datosDetalle{
		{
			Nombre:     "Departamento moderno en Palermo",
			Precio:     18500,
			Disponible: true,
			Capacidad:  1,
			Fotos:      []string{"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800"},
			Direccion:  "Thames 1850, Piso 4",
			Ciudad:     "Buenos Aires",
			Amenities:  []string{"Wi-Fi", "Aire acondicionado", "Cocina equipada", "TV"},
		},
		{
			Nombre:     "Cabaña en las sierras",
			Precio:     12000,
			Disponible: true,
			Capacidad:  1,
			Fotos:      []string{"https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800"},
			Direccion:  "Camino a La Cumbre km 12",
			Ciudad:     "Córdoba",
			Amenities:  []string{"Estacionamiento", "Calefacción", "Parrilla", "Mascotas permitidas"},
		},
		{
			Nombre:     "Suite frente al mar",
			Precio:     32000,
			Disponible: true,
			Capacidad:  20,
			Fotos:      []string{"https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800"},
			Direccion:  "Av. Costanera 450",
			Ciudad:     "Mar del Plata",
			Amenities:  []string{"Wi-Fi", "Piscina", "Desayuno incluido", "TV", "Aire acondicionado"},
		},
		{
			Nombre:     "Loft céntrico en Rosario",
			Precio:     9500,
			Disponible: true,
			Capacidad:  1,
			Fotos:      []string{"https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800"},
			Direccion:  "Córdoba 1200, Piso 2",
			Ciudad:     "Rosario",
			Amenities:  []string{"Wi-Fi", "Lavarropas", "Cocina equipada"},
		},
		{
			Nombre:     "Hotel boutique en Mendoza",
			Precio:     27000,
			Disponible: true,
			Capacidad:  30,
			Fotos:      []string{"https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800"},
			Direccion:  "San Martín 890",
			Ciudad:     "Mendoza",
			Amenities:  []string{"Wi-Fi", "Piscina", "Desayuno incluido", "Estacionamiento", "Aire acondicionado"},
		},
		{
			Nombre:     "Apartamento en Recoleta",
			Precio:     22000,
			Disponible: true,
			Capacidad:  1,
			Fotos:      []string{"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800"},
			Direccion:  "Av. Callao 320, Piso 7",
			Ciudad:     "Buenos Aires",
			Amenities:  []string{"Wi-Fi", "Aire acondicionado", "TV", "Cocina equipada"},
		},
		{
			Nombre:     "Casa con pileta en Bariloche",
			Precio:     41000,
			Disponible: true,
			Capacidad:  1,
			Fotos:      []string{"https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800"},
			Direccion:  "Av. Los Pioneros 3200",
			Ciudad:     "Bariloche",
			Amenities:  []string{"Piscina", "Estacionamiento", "Calefacción", "Parrilla", "Mascotas permitidas"},
		},
		{
			Nombre:     "Hostel céntrico en Salta",
			Precio:     5500,
			Disponible: true,
			Capacidad:  15,
			Fotos:      []string{"https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800"},
			Direccion:  "Balcarce 252",
			Ciudad:     "Salta",
			Amenities:  []string{"Wi-Fi", "Desayuno incluido", "TV"},
		},
		{
			Nombre:     "Estudio en Microcentro",
			Precio:     8000,
			Disponible: false,
			Capacidad:  1,
			Fotos:      []string{"https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800"},
			Direccion:  "Florida 540, Piso 10",
			Ciudad:     "Buenos Aires",
			Amenities:  []string{"Wi-Fi", "Aire acondicionado"},
		},
		{
			Nombre:     "Villa frente al lago",
			Precio:     55000,
			Disponible: true,
			Capacidad:  1,
			Fotos:      []string{"https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800"},
			Direccion:  "Ruta 40 km 1820",
			Ciudad:     "Bariloche",
			Amenities:  []string{"Wi-Fi", "Piscina", "Estacionamiento", "Calefacción", "Cocina equipada", "Parrilla"},
		},
	}

	alojamientos := []models.Alojamiento{}
	col := config.MongoDB.Collection("alojamientos_detalle")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	for i, d := range datos {
		gestor := gestores[i%len(gestores)]

		detalle := models.AlojamientoDetalle{
			Fotos:     d.Fotos,
			Direccion: d.Direccion,
			Ciudad:    d.Ciudad,
			Amenities: d.Amenities,
		}

		result, err := col.InsertOne(ctx, detalle)
		if err != nil {
			log.Printf("Seeder: error insertando detalle en Mongo para '%s': %v", d.Nombre, err)
			continue
		}

		mongoID := result.InsertedID.(primitive.ObjectID).Hex()

		alojamiento := models.Alojamiento{
			GestorID:    gestor.ID,
			Nombre:      d.Nombre,
			Ciudad:      d.Ciudad,
			PrecioNoche: d.Precio,
			Disponible:  d.Disponible,
			Capacidad:   d.Capacidad,
			MongoID:     mongoID,
		}

		if err = config.DB.Create(&alojamiento).Error; err != nil {
			log.Printf("Seeder: error creando alojamiento '%s': %v", d.Nombre, err)
			continue
		}

		alojamientos = append(alojamientos, alojamiento)
	}

	return alojamientos
}

func crearReservas(usuarios []models.User, alojamientos []models.Alojamiento) {
	clientes := []models.User{}
	for _, u := range usuarios {
		if u.Role == models.RoleCliente {
			clientes = append(clientes, u)
		}
	}

	disponibles := []models.Alojamiento{}
	for _, a := range alojamientos {
		if a.Disponible {
			disponibles = append(disponibles, a)
		}
	}

	if len(clientes) == 0 || len(disponibles) == 0 {
		return
	}

	hoy := time.Now().Truncate(24 * time.Hour)

	reservas := []models.Reserva{
		{ClienteID: clientes[0].ID, AlojamientoID: disponibles[0].ID, FechaInicio: hoy.AddDate(0, 0, 5),   FechaFin: hoy.AddDate(0, 0, 10),  Estado: models.EstadoActiva},
		{ClienteID: clientes[0].ID, AlojamientoID: disponibles[2].ID, FechaInicio: hoy.AddDate(0, 0, -20), FechaFin: hoy.AddDate(0, 0, -15), Estado: models.EstadoCancelada},
		{ClienteID: clientes[1].ID, AlojamientoID: disponibles[1].ID, FechaInicio: hoy.AddDate(0, 0, 2),   FechaFin: hoy.AddDate(0, 0, 7),   Estado: models.EstadoActiva},
		{ClienteID: clientes[1].ID, AlojamientoID: disponibles[4].ID, FechaInicio: hoy.AddDate(0, 0, -10), FechaFin: hoy.AddDate(0, 0, -5),  Estado: models.EstadoActiva},
		{ClienteID: clientes[2].ID, AlojamientoID: disponibles[3].ID, FechaInicio: hoy.AddDate(0, 0, 15),  FechaFin: hoy.AddDate(0, 0, 20),  Estado: models.EstadoActiva},
		{ClienteID: clientes[3].ID, AlojamientoID: disponibles[5].ID, FechaInicio: hoy.AddDate(0, 0, 1),   FechaFin: hoy.AddDate(0, 0, 4),   Estado: models.EstadoActiva},
		{ClienteID: clientes[4].ID, AlojamientoID: disponibles[6].ID, FechaInicio: hoy.AddDate(0, 0, -30), FechaFin: hoy.AddDate(0, 0, -25), Estado: models.EstadoCancelada},
	}

	for _, r := range reservas {
		if err := config.DB.Create(&r).Error; err != nil {
			log.Printf("Seeder: error creando reserva: %v", err)
		}
	}
}
