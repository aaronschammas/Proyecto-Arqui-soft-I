package services

import (
	"errors"
	"log"

	"arqui-soft-1/config"
	"arqui-soft-1/models"
	"arqui-soft-1/utils"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type RegisterRequest struct {
	Email    string      `json:"email"    binding:"required,email"`
	Password string      `json:"password" binding:"required,min=6"`
	Role     models.Role `json:"role"`
}

type LoginRequest struct {
	Email    string `json:"email"    binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type AuthResponse struct {
	AccessToken  string      `json:"access_token"`
	RefreshToken string      `json:"refresh_token"`
	User         models.User `json:"user"`
}

func Register(req RegisterRequest) (*models.User, error) {
	if req.Role == "" || req.Role == models.RoleSuper {
		req.Role = models.RoleCliente
	}

	var existing models.User
	if err := config.DB.Where("email = ?", req.Email).First(&existing).Error; err == nil {
		return nil, errors.New("el email ya está registrado")
	}

	hashed, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, errors.New("error al procesar la contraseña")
	}

	user := &models.User{
		Email:    req.Email,
		Password: string(hashed),
		Role:     req.Role,
	}

	if err = config.DB.Create(user).Error; err != nil {
		return nil, errors.New("error al crear el usuario")
	}

	return user, nil
}

func Login(req LoginRequest) (*AuthResponse, error) {
	var user models.User
	if err := config.DB.Where("email = ?", req.Email).First(&user).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			log.Printf("Login: usuario no encontrado → %s", req.Email)
			return nil, errors.New("credenciales inválidas")
		}
		log.Printf("Login: error de DB buscando usuario %s → %v", req.Email, err)
		return nil, err
	}

	log.Printf("Login: usuario encontrado → %s | role: %s | hash: %s", user.Email, user.Role, user.Password[:20])

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
		log.Printf("Login: contraseña incorrecta para %s → %v", req.Email, err)
		return nil, errors.New("credenciales inválidas")
	}

	log.Printf("Login: contraseña correcta para %s", req.Email)

	activeMode := ""
	if user.Role == models.RoleSuper {
		activeMode = string(models.RoleCliente)
	}

	accessToken, err := utils.GenerateAccessToken(&user, activeMode)
	if err != nil {
		log.Printf("Login: error generando access token para %s → %v", req.Email, err)
		return nil, errors.New("error generando access token")
	}

	refreshToken, err := utils.GenerateRefreshToken(&user)
	if err != nil {
		log.Printf("Login: error generando refresh token para %s → %v", req.Email, err)
		return nil, errors.New("error generando refresh token")
	}

	return &AuthResponse{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
		User:         user,
	}, nil
}

func RefreshAccessToken(refreshTokenStr string) (string, error) {
	claims, err := utils.ValidateJWT(refreshTokenStr)
	if err != nil {
		return "", errors.New("refresh token inválido o expirado")
	}

	var user models.User
	if err = config.DB.First(&user, claims.UserID).Error; err != nil {
		return "", errors.New("usuario no encontrado")
	}

	activeMode := ""
	if user.Role == models.RoleSuper {
		activeMode = string(models.RoleCliente)
	}

	return utils.GenerateAccessToken(&user, activeMode)
}
