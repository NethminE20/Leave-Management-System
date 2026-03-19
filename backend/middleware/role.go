package middleware

import (
    "github.com/gin-gonic/gin"
    "net/http"
)

func ManagerOnly() gin.HandlerFunc {
    return func(c *gin.Context) {
        role, _ := c.Get("role")

        if role != "manager" {
            c.JSON(http.StatusForbidden, gin.H{"error": "Managers only"})
            c.Abort()
            return
        }

        c.Next()
    }
}