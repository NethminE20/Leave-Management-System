package models

import "time"

type Leave struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	EmployeeID uint     `json:"employee_id"`
	Employee   Employee `json:"employee,omitempty" gorm:"foreignKey:EmployeeID;references:ID"`

	StartDate string `json:"start_date" binding:"required" example:"2026-03-20"`
	EndDate   string `json:"end_date" binding:"required" example:"2026-03-22"`
	Reason    string `json:"reason" binding:"required,min=5"`
	Status    string `json:"status"`
}
