package controllers

import (
	"leave-system/config"
	"leave-system/models"
	"leave-system/utils"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

// @Summary Register user
// @Tags Auth
// @Accept json
// @Produce json
// @Param user body models.Employee true "User"
// @Success 200 {object} map[string]string
// @Router /api/v1/register [post]
func Register(c *gin.Context) {
	var user models.Employee

	if err := c.ShouldBindJSON(&user); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": err.Error(),
		})
		return
	}

	user.Email = strings.TrimSpace(user.Email)

	var existing models.Employee
	config.DB.Where("email = ?", user.Email).First(&existing)

	if existing.ID != 0 {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "Email already registered",
		})
		return
	}

	hashed, err := bcrypt.GenerateFromPassword([]byte(user.Password), 14)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Error hashing password",
		})
		return
	}

	user.Password = string(hashed)

	if err := config.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to register user",
		})
		return
	}

	user.Password = ""

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "User registered successfully",
	})
}

// @Summary Login
// @Tags Auth
// @Accept json
// @Produce json
// @Param user body object{email=string,password=string} true "Login Data"
// @Success 200 {object} map[string]string
// @Router /api/v1/login [post]
func Login(c *gin.Context) {

	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": err.Error(),
		})
		return
	}

	input.Email = strings.TrimSpace(input.Email)

	var user models.Employee

	if err := config.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "User not found",
		})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "Invalid password",
		})
		return
	}

	token, err := utils.GenerateToken(user.ID, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to generate token",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"token":   token,
	})
}
