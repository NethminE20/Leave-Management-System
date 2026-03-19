package controllers

import (
	"leave-system/config"
	"leave-system/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

type LeaveRequest struct {
	StartDate string `json:"start_date" binding:"required"`
	EndDate   string `json:"end_date" binding:"required"`
	Reason    string `json:"reason" binding:"required,min=5"`
}

// @Summary Apply Leave
// @Tags Leave
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param leave body LeaveRequest true "Leave Data"
// @Success 200 {object} models.Leave
// @Router /api/v1/leave [post]
func ApplyLeave(c *gin.Context) {

	var req LeaveRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": err.Error(),
		})
		return
	}

	if req.StartDate > req.EndDate {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "Start date must be before end date",
		})
		return
	}

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "Unauthorized",
		})
		return
	}

	leave := models.Leave{
		EmployeeID: userID.(uint),
		StartDate:  req.StartDate,
		EndDate:    req.EndDate,
		Reason:     req.Reason,
		Status:     "pending",
	}

	if err := config.DB.Create(&leave).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to create leave",
		})
		return
	}

	var result models.Leave
	err := config.DB.
		Preload("Employee").
		Where("id = ?", leave.ID).
		First(&result).Error

	if err != nil {
		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"data":    leave,
			"note":    "Employee data not loaded",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    result,
	})
}

// @Summary Get All Leaves
// @Tags Leave
// @Security BearerAuth
// @Success 200 {array} models.Leave
// @Router /api/v1/leave [get]
func GetLeaves(c *gin.Context) {
	var leaves []models.Leave

	if err := config.DB.Preload("Employee").Find(&leaves).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to fetch leaves",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    leaves,
	})
}

// @Summary Approve Leave
// @Tags Leave
// @Security BearerAuth
// @Param id path int true "Leave ID"
// @Success 200 {object} models.Leave
// @Router /api/v1/admin/leave/{id}/approve [put]
func ApproveLeave(c *gin.Context) {
	id := c.Param("id")

	var leave models.Leave

	if err := config.DB.First(&leave, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"success": false,
			"message": "Leave not found",
		})
		return
	}

	if leave.Status != "pending" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "Leave already processed",
		})
		return
	}

	leave.Status = "approved"

	if err := config.DB.Save(&leave).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to update leave",
		})
		return
	}

	var result models.Leave
	err := config.DB.Preload("Employee").
		Where("id = ?", leave.ID).
		First(&result).Error

	if err != nil {
		c.JSON(200, gin.H{
			"success": true,
			"data":    leave,
			"note":    "Employee not loaded",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    result,
	})
}

// @Summary Reject Leave
// @Tags Leave
// @Security BearerAuth
// @Param id path int true "Leave ID"
// @Success 200 {object} models.Leave
// @Router /api/v1/admin/leave/{id}/reject [put]
func RejectLeave(c *gin.Context) {
	id := c.Param("id")

	var leave models.Leave

	if err := config.DB.First(&leave, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"success": false,
			"message": "Leave not found",
		})
		return
	}

	if leave.Status != "pending" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "Leave already processed",
		})
		return
	}

	leave.Status = "rejected"

	if err := config.DB.Save(&leave).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to update leave",
		})
		return
	}

	var result models.Leave
	err := config.DB.Preload("Employee").
		Where("id = ?", leave.ID).
		First(&result).Error

	if err != nil {
		c.JSON(200, gin.H{
			"success": true,
			"data":    leave,
			"note":    "Employee not loaded",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    result,
	})
}

// @Summary Cancel Leave (Employee)
// @Tags Leave
// @Security BearerAuth
// @Param id path int true "Leave ID"
// @Success 200 {object} models.Leave
// @Router /api/v1/leave/{id}/cancel [put]
func CancelLeave(c *gin.Context) {

	id := c.Param("id")

	userIDRaw, _ := c.Get("user_id")
	userID := userIDRaw.(uint)

	var leave models.Leave

	if err := config.DB.First(&leave, id).Error; err != nil {
		c.JSON(404, gin.H{
			"success": false,
			"message": "Leave not found",
		})
		return
	}

	if leave.EmployeeID != userID {
		c.JSON(403, gin.H{
			"success": false,
			"message": "You can only cancel your own leave",
		})
		return
	}

	if leave.Status != "pending" {
		c.JSON(400, gin.H{
			"success": false,
			"message": "Only pending leave can be cancelled",
		})
		return
	}

	leave.Status = "cancelled"

	if err := config.DB.Save(&leave).Error; err != nil {
		c.JSON(500, gin.H{
			"success": false,
			"message": "Failed to cancel leave",
		})
		return
	}

	var result models.Leave
	config.DB.Preload("Employee").
		Where("id = ?", leave.ID).
		First(&result)

	c.JSON(200, gin.H{
		"success": true,
		"data":    result,
	})
}

// @Summary Get My Leave Requests
// @Tags Leave
// @Security BearerAuth
// @Success 200 {array} models.Leave
// @Router /api/v1/leave/my [get]
func GetMyLeaves(c *gin.Context) {

	userIDRaw, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "Unauthorized",
		})
		return
	}

	userID := userIDRaw.(uint)

	var leaves []models.Leave

	if err := config.DB.
		Preload("Employee").
		Where("employee_id = ?", userID).
		Order("created_at DESC").
		Find(&leaves).Error; err != nil {

		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to fetch your leave requests",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    leaves,
	})
}
