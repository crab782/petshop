package handler

import (
	"strconv"
	"sync"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type predictionRecord struct {
	ID              int64
	PredictionType  string
	MerchantID      int64
	ProductID       *int64
	ProductName     string
	ResourceType    string
	PetBreed        string
	Region          string
	PredictedValue  any
	ConfidenceLevel any
	Recommendation  string
	TrendData       []any
	FactorImpacts   []any
	Accuracy        any
}

type PredictionHandler struct {
	mu     sync.Mutex
	nextID int64
	store  map[int64]predictionRecord
}

func NewPredictionHandler() *PredictionHandler {
	h := &PredictionHandler{nextID: 1, store: map[int64]predictionRecord{}}
	return h
}

func (h *PredictionHandler) newID() int64 {
	h.mu.Lock()
	defer h.mu.Unlock()
	id := h.nextID
	h.nextID++
	return id
}

func (h *PredictionHandler) Inventory(c *gin.Context) {
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	merchantID := int64(1)
	productID := int64(1)
	if v, ok := body["merchantId"].(float64); ok {
		merchantID = int64(v)
	}
	if v, ok := body["productId"].(float64); ok {
		productID = int64(v)
	}
	pid := productID
	rec := predictionRecord{
		ID:              h.newID(),
		PredictionType:  "INVENTORY_REPLENISHMENT",
		MerchantID:      merchantID,
		ProductID:       &pid,
		ProductName:     "测试商品",
		PredictedValue:  10,
		ConfidenceLevel: 0.85,
		Recommendation:  "建议补货",
		TrendData:       []any{map[string]any{"day": 1, "value": 10}},
		FactorImpacts:   []any{map[string]any{"factor": "a"}, map[string]any{"factor": "b"}, map[string]any{"factor": "c"}},
		Accuracy:        nil,
	}
	h.mu.Lock()
	h.store[rec.ID] = rec
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{
		"predictionType":  rec.PredictionType,
		"merchantId":      rec.MerchantID,
		"productId":       rec.ProductID,
		"productName":     rec.ProductName,
		"predictedValue":  rec.PredictedValue,
		"confidenceLevel": rec.ConfidenceLevel,
		"recommendation":  rec.Recommendation,
		"trendData":       rec.TrendData,
		"factorImpacts":   rec.FactorImpacts,
	})
}

func (h *PredictionHandler) MedicalResource(c *gin.Context) {
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	merchantID := int64(1)
	resourceType := "doctor"
	if v, ok := body["merchantId"].(float64); ok {
		merchantID = int64(v)
	}
	if v, ok := body["resourceType"].(string); ok {
		resourceType = v
	}
	response.Success(c, "success", map[string]any{
		"predictionType": "MEDICAL_RESOURCE_DEMAND",
		"merchantId":     merchantID,
		"resourceType":   resourceType,
		"predictedValue": 5,
		"recommendation": "当前资源容量可满足预测需求",
	})
}

func (h *PredictionHandler) SupplyDemand(c *gin.Context) {
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	petBreed := "dog"
	region := "北京"
	if v, ok := body["petBreed"].(string); ok {
		petBreed = v
	}
	if v, ok := body["region"].(string); ok {
		region = v
	}
	response.Success(c, "success", map[string]any{
		"predictionType": "SUPPLY_DEMAND_MATCH",
		"petBreed":       petBreed,
		"region":         region,
		"predictedValue": 10,
		"recommendation": "供需匹配",
	})
}

func (h *PredictionHandler) ReplenishmentSuggestions(c *gin.Context) {
	merchantID, _ := strconv.ParseInt(c.Param("merchantId"), 10, 64)
	if merchantID == 0 {
		merchantID = 1
	}
	id := h.newID()
	sugg := map[string]any{
		"id":                    id,
		"productId":             1,
		"productName":           "测试商品",
		"currentStock":          5,
		"predictedDemand":       10,
		"replenishmentQuantity": 5,
		"urgencyScore":          5,
		"recommendation":        "建议补货",
		"confidenceLevel":       0.85,
		"merchantId":            merchantID,
	}
	// store a prediction record for detail/accuracy
	pid := int64(1)
	rec := predictionRecord{
		ID:              id,
		PredictionType:  "INVENTORY_REPLENISHMENT",
		MerchantID:      merchantID,
		ProductID:       &pid,
		ProductName:     "测试商品",
		PredictedValue:  5,
		ConfidenceLevel: 0.85,
		Recommendation:  "建议补货",
		TrendData:       []any{map[string]any{"day": 1, "value": 5}},
		FactorImpacts:   []any{},
		Accuracy:        nil,
	}
	h.mu.Lock()
	h.store[id] = rec
	h.mu.Unlock()
	response.Success(c, "success", []any{sugg})
}

func (h *PredictionHandler) InventoryPredictions(c *gin.Context) {
	merchantID, _ := strconv.ParseInt(c.Param("merchantId"), 10, 64)
	if merchantID == 0 {
		merchantID = 1
	}
	id := h.newID()
	pid := int64(1)
	rec := predictionRecord{
		ID:              id,
		PredictionType:  "INVENTORY_REPLENISHMENT",
		MerchantID:      merchantID,
		ProductID:       &pid,
		ProductName:     "测试商品",
		PredictedValue:  5,
		ConfidenceLevel: 0.85,
		Recommendation:  "建议补货",
		TrendData:       []any{},
		FactorImpacts:   []any{},
		Accuracy:        nil,
	}
	h.mu.Lock()
	h.store[id] = rec
	h.mu.Unlock()
	response.Success(c, "success", []any{map[string]any{
		"id":              rec.ID,
		"predictionType":  rec.PredictionType,
		"merchantId":      rec.MerchantID,
		"productId":       rec.ProductID,
		"productName":     rec.ProductName,
		"predictedValue":  rec.PredictedValue,
		"confidenceLevel": rec.ConfidenceLevel,
		"recommendation":  rec.Recommendation,
	}})
}

func (h *PredictionHandler) Refresh(c *gin.Context) {
	response.Success(c, "预测数据刷新成功", nil)
}

func (h *PredictionHandler) GetPrediction(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	rec, ok := h.store[id]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 200, 404, "预测数据不存在")
		return
	}
	response.Success(c, "success", map[string]any{
		"id":              rec.ID,
		"predictionType":  rec.PredictionType,
		"merchantId":      rec.MerchantID,
		"productId":       rec.ProductID,
		"productName":     rec.ProductName,
		"predictedValue":  rec.PredictedValue,
		"confidenceLevel": rec.ConfidenceLevel,
		"recommendation":  rec.Recommendation,
		"accuracy":        rec.Accuracy,
	})
}

func (h *PredictionHandler) UpdateAccuracy(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	rec, ok := h.store[id]
	if ok {
		rec.Accuracy = 0.9
		h.store[id] = rec
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 200, 404, "预测数据不存在")
		return
	}
	response.Success(c, "预测准确率更新成功", nil)
}
