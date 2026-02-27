package services

import (
	"errors"

	"arqui-soft-1/config"
	"arqui-soft-1/models"
)

type CreateComentarioRequest struct {
	Texto      string `json:"texto"      binding:"required,min=3"`
	Valoracion int    `json:"valoracion" binding:"required,min=1,max=5"`
}

type ComentarioResponse struct {
	models.Comentario
	Promedio float64 `json:"promedio"`
	Total    int64   `json:"total"`
}

func CreateComentario(userID uint, userEmail string, alojamientoID uint, req CreateComentarioRequest) (*models.Comentario, error) {
	var alojamiento models.Alojamiento
	if err := config.DB.First(&alojamiento, alojamientoID).Error; err != nil {
		return nil, errors.New("alojamiento no encontrado")
	}

	var existente models.Comentario
	if err := config.DB.Where("user_id = ? AND alojamiento_id = ?", userID, alojamientoID).First(&existente).Error; err == nil {
		return nil, errors.New("ya dejaste un comentario en este alojamiento")
	}

	comentario := &models.Comentario{
		UserID:        userID,
		UserEmail:     userEmail,
		AlojamientoID: alojamientoID,
		Texto:         req.Texto,
		Valoracion:    req.Valoracion,
	}

	if err := config.DB.Create(comentario).Error; err != nil {
		return nil, errors.New("error al guardar el comentario")
	}

	return comentario, nil
}

func GetComentariosByAlojamiento(alojamientoID uint) ([]models.Comentario, float64, int64, error) {
	var comentarios []models.Comentario
	if err := config.DB.Where("alojamiento_id = ?", alojamientoID).Order("created_at desc").Find(&comentarios).Error; err != nil {
		return nil, 0, 0, err
	}

	var total int64
	var suma float64
	config.DB.Model(&models.Comentario{}).Where("alojamiento_id = ?", alojamientoID).Count(&total)

	if total > 0 {
		type Resultado struct{ Promedio float64 }
		var res Resultado
		config.DB.Model(&models.Comentario{}).Select("AVG(valoracion) as promedio").Where("alojamiento_id = ?", alojamientoID).Scan(&res)
		suma = res.Promedio
	}

	return comentarios, suma, total, nil
}
