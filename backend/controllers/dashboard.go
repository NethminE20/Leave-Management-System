package controllers

import (
	"leave-system/config"
	"leave-system/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

// @Summary Dashboard
// @Tags Dashboard
// @Security BearerAuth
// @Router /api/v1/dashboard [get]
func Dashboard(c *gin.Context) {

	roleRaw, _ := c.Get("role")
	role := roleRaw.(string)

	userIDRaw, _ := c.Get("user_id")
	userID := userIDRaw.(uint)

	var totalEmployees int64
	var totalLeaves int64
	var pending int64
	var approved int64
	var rejected int64
	var cancelled int64

	if role == "manager" {

		config.DB.Model(&models.Employee{}).Count(&totalEmployees)
		config.DB.Model(&models.Leave{}).Count(&totalLeaves)

		config.DB.Model(&models.Leave{}).Where("status = ?", "pending").Count(&pending)
		config.DB.Model(&models.Leave{}).Where("status = ?", "approved").Count(&approved)
		config.DB.Model(&models.Leave{}).Where("status = ?", "rejected").Count(&rejected)
		config.DB.Model(&models.Leave{}).Where("status = ?", "cancelled").Count(&cancelled)

	} else {

		config.DB.Model(&models.Leave{}).
			Where("employee_id = ?", userID).
			Count(&totalLeaves)

		config.DB.Model(&models.Leave{}).
			Where("employee_id = ? AND status = ?", userID, "pending").
			Count(&pending)

		config.DB.Model(&models.Leave{}).
			Where("employee_id = ? AND status = ?", userID, "approved").
			Count(&approved)

		config.DB.Model(&models.Leave{}).
			Where("employee_id = ? AND status = ?", userID, "rejected").
			Count(&rejected)

		config.DB.Model(&models.Leave{}).
			Where("employee_id = ? AND status = ?", userID, "cancelled").
			Count(&cancelled)
	}

	var approvalRate float64
	if totalLeaves > 0 {
		approvalRate = float64(approved) / float64(totalLeaves) * 100
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data": gin.H{
			"employees":     totalEmployees,
			"total_leaves":  totalLeaves,
			"pending":       pending,
			"approved":      approved,
			"rejected":      rejected,
			"cancelled":     cancelled,
			"approval_rate": approvalRate,
		},
	})
}
