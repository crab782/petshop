package handler

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type UploadHandler struct{}

func NewUploadHandler() *UploadHandler { return &UploadHandler{} }

const (
	maxUploadSize = 10 << 20 // 10MB
)

var allowedUploadExts = map[string]bool{
	".jpg": true, ".jpeg": true, ".png": true, ".gif": true,
	".webp": true, ".pdf": true, ".doc": true, ".docx": true,
}

func (h *UploadHandler) Handle(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		response.Error(c, 400, 400, "file required")
		return
	}
	if file.Size > maxUploadSize {
		response.Error(c, 413, 413, "file too large")
		return
	}
	ext := strings.ToLower(filepath.Ext(file.Filename))
	if !allowedUploadExts[ext] {
		response.Error(c, 400, 400, "file type not allowed")
		return
	}
	if err := os.MkdirAll("uploads", 0755); err != nil {
		response.Error(c, 500, 500, "create upload dir failed")
		return
	}
	name := fmt.Sprintf("%d-%d%s", time.Now().UnixNano(), time.Now().UnixNano()%100000, ext)
	dst := filepath.Join("uploads", name)
	if err := c.SaveUploadedFile(file, dst); err != nil {
		response.Error(c, 500, 500, "save file failed")
		return
	}
	response.Success(c, "success", gin.H{
		"filename": file.Filename,
		"size":     file.Size,
		"url":      "/uploads/" + name,
	})
}
