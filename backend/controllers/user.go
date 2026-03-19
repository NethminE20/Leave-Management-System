package controllers

import (
	"leave-system/config"
	"leave-system/models"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

// @Summary Get Profile
// @Tags User
// @Security BearerAuth
// @Success 200 {object} models.Employee
// @Router /api/v1/user/profile [get]
func GetProfile(c *gin.Context) {

	userIDRaw, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "Unauthorized",
		})
		return
	}

	userID := userIDRaw.(uint)

	var user models.Employee

	if err := config.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"success": false,
			"message": "User not found",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    user,
	})
}

type UpdateProfileRequest struct {
	Name  string `json:"name"`
	Email string `json:"email"`
}

// @Summary Update Profile
// @Tags User
// @Security BearerAuth
// @Param user body UpdateProfileRequest true "Update Profile"
// @Success 200 {object} models.Employee
// @Router /api/v1/user/profile [put]
func UpdateProfile(c *gin.Context) {

	userIDRaw, _ := c.Get("user_id")
	userID := userIDRaw.(uint)

	var req UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"success": false, "message": err.Error()})
		return
	}

	req.Name = strings.TrimSpace(req.Name)
	req.Email = strings.TrimSpace(req.Email)

	if req.Name == "" && req.Email == "" {
		c.JSON(400, gin.H{
			"success": false,
			"message": "Nothing to update",
		})
		return
	}

	var user models.Employee

	if err := config.DB.First(&user, userID).Error; err != nil {
		c.JSON(404, gin.H{"success": false, "message": "User not found"})
		return
	}

	if req.Email != "" {
		var existing models.Employee
		config.DB.Where("email = ?", req.Email).First(&existing)

		if existing.ID != 0 && existing.ID != user.ID {
			c.JSON(400, gin.H{
				"success": false,
				"message": "Email already in use",
			})
			return
		}
	}

	if req.Name != "" {
		user.Name = req.Name
	}
	if req.Email != "" {
		user.Email = req.Email
	}

	config.DB.Save(&user)

	c.JSON(200, gin.H{
		"success": true,
		"data":    user,
	})
}

// @Summary Delete User (Admin)
// @Tags User
// @Security BearerAuth
// @Param id path int true "User ID"
// @Success 200
// @Router /api/v1/admin/users/{id} [delete]
func DeleteUser(c *gin.Context) {

	id := c.Param("id")

	var user models.Employee

	if err := config.DB.First(&user, id).Error; err != nil {
		c.JSON(404, gin.H{
			"success": false,
			"message": "User not found",
		})
		return
	}

	requestUserIDRaw, _ := c.Get("user_id")
	requestUserID := requestUserIDRaw.(uint)

	if user.ID == requestUserID {
		c.JSON(400, gin.H{
			"success": false,
			"message": "You cannot delete your own account",
		})
		return
	}

	config.DB.Delete(&user)

	c.JSON(200, gin.H{
		"success": true,
		"message": "User deleted successfully",
	})
}
