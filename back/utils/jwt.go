package utils

import (
	"errors"
	"os"
	"time"

	"arqui-soft-1/models"
	"github.com/golang-jwt/jwt/v5"
)

type Claims struct {
	UserID     uint        `json:"user_id"`
	Email      string      `json:"email"`
	Role       models.Role `json:"role"`
	ActiveMode string      `json:"active_mode,omitempty"`
	jwt.RegisteredClaims
}

func GenerateAccessToken(user *models.User, activeMode string) (string, error) {
	return buildToken(user, activeMode, time.Hour)
}

func GenerateRefreshToken(user *models.User) (string, error) {
	return buildToken(user, "", 7*24*time.Hour)
}

func buildToken(user *models.User, activeMode string, duration time.Duration) (string, error) {
	secret := []byte(os.Getenv("JWT_SECRET"))
	claims := Claims{
		UserID:     user.ID,
		Email:      user.Email,
		Role:       user.Role,
		ActiveMode: activeMode,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(duration)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(secret)
}

func ValidateJWT(tokenStr string) (*Claims, error) {
	secret := []byte(os.Getenv("JWT_SECRET"))
	token, err := jwt.ParseWithClaims(tokenStr, &Claims{}, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("método de firma inesperado")
		}
		return secret, nil
	})
	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(*Claims)
	if !ok || !token.Valid {
		return nil, errors.New("token inválido")
	}
	return claims, nil
}
