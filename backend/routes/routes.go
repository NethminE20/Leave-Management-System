package routes

import (
	"leave-system/controllers"
	"leave-system/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {

	// API Versioning
	api := r.Group("/api")
	v1 := api.Group("/v1")

	// Public Routes
	v1.POST("/register", controllers.Register)
	v1.POST("/login", controllers.Login)

	// Protected Routes
	auth := v1.Group("/")
	auth.Use(middleware.AuthMiddleware())

	// User Routes
	user := auth.Group("/user")
	{
		user.GET("/profile", controllers.GetProfile)
		user.PUT("/profile", controllers.UpdateProfile)
	}

	// Leave Routes
	leave := auth.Group("/leave")
	{
		leave.POST("", controllers.ApplyLeave)
		leave.GET("", controllers.GetLeaves)
		leave.PUT("/:id/cancel", controllers.CancelLeave)
		leave.GET("/my", controllers.GetMyLeaves)
	}

	// Dashboard
	auth.GET("/dashboard", controllers.Dashboard)

	// Admin Routes
	admin := auth.Group("/admin")
	admin.Use(middleware.ManagerOnly())
	{
		admin.DELETE("/users/:id", controllers.DeleteUser)
		admin.PUT("/leave/:id/approve", controllers.ApproveLeave)
		admin.PUT("/leave/:id/reject", controllers.RejectLeave)
	}
}
