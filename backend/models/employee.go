package models

import "time"

type Employee struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	Name  string `json:"name" binding:"required,min=3" example:"John Doe"`
	Email string `json:"email" binding:"required,email" gorm:"uniqueIndex" example:"john@test.com"`

	Password string `json:"password" binding:"required,min=6"`

	Role string `json:"role" binding:"required,oneof=employee manager" example:"employee"`
}
