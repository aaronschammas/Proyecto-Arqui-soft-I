package router

import (
	"arqui-soft-1/controllers"
	"arqui-soft-1/middleware"
	"arqui-soft-1/models"

	"github.com/gin-gonic/gin"
)

func Register(r *gin.Engine) {
	r.GET("/diagnostico/usuarios", controllers.DiagnosticoUsuarios)

	auth := r.Group("/auth")
	{
		auth.POST("/register", controllers.Register)
		auth.POST("/login", controllers.Login)
		auth.POST("/refresh", controllers.RefreshToken)
	}

	alojamientos := r.Group("/alojamientos")
	{
		alojamientos.GET("", controllers.GetAlojamientos)
		alojamientos.GET("/:id", controllers.GetAlojamientoByID)
		alojamientos.GET("/:id/comentarios", controllers.GetComentarios)
		alojamientos.POST("/:id/comentarios", middleware.RequireAuth(), middleware.RequireRole(models.RoleCliente), controllers.CreateComentario)
	}

	reservas := r.Group("/reservas")
	reservas.Use(middleware.RequireAuth(), middleware.RequireRole(models.RoleCliente))
	{
		reservas.POST("", controllers.CreateReserva)
		reservas.GET("/mias", controllers.GetMisReservas)
		reservas.DELETE("/:id", controllers.CancelReserva)
	}

	gestor := r.Group("/gestor")
	gestor.Use(middleware.RequireAuth(), middleware.RequireRole(models.RoleGestor))
	{
		gestor.POST("/alojamientos", controllers.GestorCreateAlojamiento)
		gestor.GET("/alojamientos", controllers.GestorGetAlojamientos)
		gestor.PUT("/alojamientos/:id", controllers.GestorUpdateAlojamiento)
		gestor.DELETE("/alojamientos/:id", controllers.GestorDeleteAlojamiento)
	}

	super := r.Group("/super")
	super.Use(middleware.RequireAuth(), middleware.RequireRole())
	{
		super.POST("/switch", controllers.SwitchMode)
	}
}
