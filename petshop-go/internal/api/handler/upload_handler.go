package handler

import (
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type UploadHandler struct{}

func NewUploadHandler() *UploadHandler { return &UploadHandler{} }

func (h *UploadHandler) Handle(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		response.Error(c, 400, 400, "file required")
		return
	}
	response.Success(c, "success", gin.H{"filename": file.Filename, "size": file.Size})
}
