package services

import (
	"context"
	"errors"
	"strings"
	"time"
	"unicode"

	"arqui-soft-1/config"
	"arqui-soft-1/models"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"golang.org/x/text/transform"
	"golang.org/x/text/unicode/norm"
)

const coleccionAlojamientos = "alojamientos_detalle"

type CreateAlojamientoRequest struct {
	Nombre      string   `json:"nombre"       binding:"required"`
	PrecioNoche float64  `json:"precio_noche" binding:"required,gt=0"`
	Fotos       []string `json:"fotos"`
	Direccion   string   `json:"direccion"    binding:"required"`
	Ciudad      string   `json:"ciudad"       binding:"required"`
	Amenities   []string `json:"amenities"`
}

type UpdateAlojamientoRequest struct {
	Nombre      string   `json:"nombre"`
	PrecioNoche float64  `json:"precio_noche"`
	Disponible  *bool    `json:"disponible"`
	Fotos       []string `json:"fotos"`
	Direccion   string   `json:"direccion"`
	Ciudad      string   `json:"ciudad"`
	Amenities   []string `json:"amenities"`
}

type FiltrosAlojamiento struct {
	Ciudad         string
	PrecioMax      float64
	FechaInicio    string
	FechaFin       string
	ValoracionMin  float64
}

func normalizarTexto(s string) string {
	t := transform.Chain(norm.NFD, transform.RemoveFunc(func(r rune) bool {
		return unicode.Is(unicode.Mn, r)
	}), norm.NFC)
	result, _, _ := transform.String(t, s)
	return strings.ToLower(result)
}

func GetAlojamientos(filtros FiltrosAlojamiento) ([]models.AlojamientoResponse, error) {
	query := config.DB.Where("disponible = ?", true)

	if filtros.Ciudad != "" {
		ciudadNorm := normalizarTexto(filtros.Ciudad)
		query = query.Where(
			"LOWER(CONVERT(ciudad USING utf8mb4)) LIKE ?",
			"%"+ciudadNorm+"%",
		)
	}

	if filtros.PrecioMax > 0 {
		query = query.Where("precio_noche <= ?", filtros.PrecioMax)
	}

	if filtros.ValoracionMin > 0 {
		query = query.Where(`
			id IN (
				SELECT alojamiento_id
				FROM comentarios
				GROUP BY alojamiento_id
				HAVING AVG(valoracion) >= ?
			)
		`, filtros.ValoracionMin)
	}

	var alojamientos []models.Alojamiento
	if err := query.Find(&alojamientos).Error; err != nil {
		return nil, err
	}

	return enriquecerConMongo(alojamientos)
}

func GetAlojamientoByID(id uint) (*models.AlojamientoResponse, error) {
	var alojamiento models.Alojamiento
	if err := config.DB.First(&alojamiento, id).Error; err != nil {
		return nil, errors.New("alojamiento no encontrado")
	}

	detalle, err := getDetalleFromMongo(alojamiento.MongoID)
	if err != nil {
		detalle = &models.AlojamientoDetalle{}
	}

	return &models.AlojamientoResponse{
		Alojamiento:        alojamiento,
		AlojamientoDetalle: *detalle,
	}, nil
}

func CreateAlojamiento(gestorID uint, req CreateAlojamientoRequest) (*models.Alojamiento, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	detalle := models.AlojamientoDetalle{
		Fotos:     req.Fotos,
		Direccion: req.Direccion,
		Ciudad:    req.Ciudad,
		Amenities: req.Amenities,
	}

	col := config.MongoDB.Collection(coleccionAlojamientos)
	result, err := col.InsertOne(ctx, detalle)
	if err != nil {
		return nil, errors.New("error guardando detalle en MongoDB")
	}

	mongoID := result.InsertedID.(primitive.ObjectID).Hex()

	alojamiento := &models.Alojamiento{
		GestorID:    gestorID,
		Nombre:      req.Nombre,
		Ciudad:      req.Ciudad,
		PrecioNoche: req.PrecioNoche,
		Disponible:  true,
		MongoID:     mongoID,
	}

	if err = config.DB.Create(alojamiento).Error; err != nil {
		return nil, errors.New("error guardando alojamiento en MySQL")
	}

	return alojamiento, nil
}

func UpdateAlojamiento(id, gestorID uint, req UpdateAlojamientoRequest) error {
	var alojamiento models.Alojamiento
	if err := config.DB.Where("id = ? AND gestor_id = ?", id, gestorID).First(&alojamiento).Error; err != nil {
		return errors.New("alojamiento no encontrado o sin permiso")
	}

	updates := map[string]interface{}{}
	if req.Nombre != "" {
		updates["nombre"] = req.Nombre
	}
	if req.PrecioNoche > 0 {
		updates["precio_noche"] = req.PrecioNoche
	}
	if req.Disponible != nil {
		updates["disponible"] = *req.Disponible
	}
	if req.Ciudad != "" {
		updates["ciudad"] = req.Ciudad
	}

	if len(updates) > 0 {
		config.DB.Model(&alojamiento).Updates(updates)
	}

	if req.Direccion != "" || req.Ciudad != "" || req.Fotos != nil || req.Amenities != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		oid, err := primitive.ObjectIDFromHex(alojamiento.MongoID)
		if err != nil {
			return errors.New("referencia MongoDB inválida")
		}

		mongoUpdates := bson.M{}
		if req.Fotos != nil {
			mongoUpdates["fotos"] = req.Fotos
		}
		if req.Direccion != "" {
			mongoUpdates["direccion"] = req.Direccion
		}
		if req.Ciudad != "" {
			mongoUpdates["ciudad"] = req.Ciudad
		}
		if req.Amenities != nil {
			mongoUpdates["amenities"] = req.Amenities
		}

		col := config.MongoDB.Collection(coleccionAlojamientos)
		col.UpdateOne(ctx, bson.M{"_id": oid}, bson.M{"$set": mongoUpdates})
	}

	return nil
}

func DeleteAlojamiento(id, gestorID uint) error {
	var alojamiento models.Alojamiento
	if err := config.DB.Where("id = ? AND gestor_id = ?", id, gestorID).First(&alojamiento).Error; err != nil {
		return errors.New("alojamiento no encontrado o sin permiso")
	}

	if alojamiento.MongoID != "" {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		if oid, err := primitive.ObjectIDFromHex(alojamiento.MongoID); err == nil {
			col := config.MongoDB.Collection(coleccionAlojamientos)
			col.DeleteOne(ctx, bson.M{"_id": oid})
		}
	}

	return config.DB.Delete(&alojamiento).Error
}

func GetAlojamientosByGestor(gestorID uint) ([]models.Alojamiento, error) {
	var alojamientos []models.Alojamiento
	err := config.DB.Where("gestor_id = ?", gestorID).Find(&alojamientos).Error
	return alojamientos, err
}

func enriquecerConMongo(alojamientos []models.Alojamiento) ([]models.AlojamientoResponse, error) {
	responses := make([]models.AlojamientoResponse, 0, len(alojamientos))
	for _, a := range alojamientos {
		detalle, err := getDetalleFromMongo(a.MongoID)
		if err != nil {
			detalle = &models.AlojamientoDetalle{}
		}
		responses = append(responses, models.AlojamientoResponse{
			Alojamiento:        a,
			AlojamientoDetalle: *detalle,
		})
	}
	return responses, nil
}

func getDetalleFromMongo(mongoID string) (*models.AlojamientoDetalle, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	oid, err := primitive.ObjectIDFromHex(mongoID)
	if err != nil {
		return nil, err
	}

	col := config.MongoDB.Collection(coleccionAlojamientos)
	var detalle models.AlojamientoDetalle
	if err = col.FindOne(ctx, bson.M{"_id": oid}).Decode(&detalle); err != nil {
		return nil, err
	}

	return &detalle, nil
}
