package handler

import (
	"strconv"
	"sync"
	"time"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type flashSale struct {
	ID            int64
	ActivityName  string
	MerchantID    int64
	ProductID     int64
	FlashPrice    float64
	OriginalPrice float64
	TotalQuantity int
	SoldQuantity  int
	Status        string
}
type flashOrder struct {
	ID          int64
	FlashSaleID int64
	UserID      int64
	Quantity    int
	TotalAmount float64
}
type groupBuy struct {
	ID              int64
	MerchantID      int64
	ProductID       int64
	GroupPrice      float64
	OriginalPrice   float64
	MinParticipants int
	MaxParticipants int
	Status          string
}
type groupOrder struct {
	ID       int64
	GroupID  int64
	UserID   int64
	IsLeader bool
}
type fullReduction struct {
	ID                int64
	MerchantID        int64
	ActivityName      string
	ActivityType      int
	ThresholdAmount   float64
	ReductionAmount   float64
	MaxDiscountAmount float64
	TotalLimit        int
	Status            int
}

type PromotionHandler struct {
	mu          sync.Mutex
	nextID      int64
	flash       map[int64]*flashSale
	flashOrders []flashOrder
	groups      map[int64]*groupBuy
	groupOrders []groupOrder
	fulls       map[int64]*fullReduction
}

func NewPromotionHandler() *PromotionHandler {
	return &PromotionHandler{nextID: 1, flash: map[int64]*flashSale{}, groups: map[int64]*groupBuy{}, fulls: map[int64]*fullReduction{}}
}
func (h *PromotionHandler) id() int64 {
	h.mu.Lock()
	defer h.mu.Unlock()
	id := h.nextID
	h.nextID++
	return id
}

func (h *PromotionHandler) flashResp(fs *flashSale) map[string]any {
	return map[string]any{"id": fs.ID, "activityName": fs.ActivityName, "merchantId": fs.MerchantID, "productId": fs.ProductID, "flashPrice": fs.FlashPrice, "originalPrice": fs.OriginalPrice, "totalQuantity": fs.TotalQuantity, "soldQuantity": fs.SoldQuantity, "status": fs.Status}
}

func (h *PromotionHandler) CreateFlashSale(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	fs := &flashSale{ID: h.id(), ActivityName: str(body["activityName"]), MerchantID: i64(body["merchantId"]), ProductID: i64(body["productId"]), FlashPrice: f64(body["flashPrice"]), OriginalPrice: f64(body["originalPrice"]), TotalQuantity: int(i64(body["totalQuantity"])), Status: "upcoming"}
	h.mu.Lock()
	h.flash[fs.ID] = fs
	h.mu.Unlock()
	c.JSON(201, gin.H{"code": 200, "message": "创建成功", "data": h.flashResp(fs), "success": true})
}
func (h *PromotionHandler) GetFlashSale(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	fs, ok := h.flash[id]
	h.mu.Unlock()
	if !ok {
		c.JSON(404, gin.H{"code": 404, "message": "秒杀活动不存在", "data": nil, "success": false})
		return
	}
	response.Success(c, "success", h.flashResp(fs))
}
func (h *PromotionHandler) ListFlashSales(c *gin.Context) {
	h.mu.Lock()
	list := []any{}
	for _, fs := range h.flash {
		list = append(list, h.flashResp(fs))
	}
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"total": len(list), "data": list})
}
func (h *PromotionHandler) SearchFlashSales(c *gin.Context) { h.ListFlashSales(c) }
func (h *PromotionHandler) UpdateFlashSale(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	fs, ok := h.flash[id]
	h.mu.Unlock()
	if !ok {
		c.JSON(404, gin.H{"code": 404, "message": "秒杀活动不存在", "data": nil, "success": false})
		return
	}
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	h.mu.Lock()
	if v := str(body["activityName"]); v != "" {
		fs.ActivityName = v
	}
	if v, ok := body["flashPrice"]; ok {
		fs.FlashPrice = f64(v)
	}
	h.mu.Unlock()
	response.Success(c, "success", h.flashResp(fs))
}
func (h *PromotionHandler) DeleteFlashSale(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	delete(h.flash, id)
	h.mu.Unlock()
	response.Success(c, "success", true)
}
func (h *PromotionHandler) BatchDeleteFlashSales(c *gin.Context) {
	var ids []int64
	_ = c.ShouldBindJSON(&ids)
	h.mu.Lock()
	for _, id := range ids {
		delete(h.flash, id)
	}
	h.mu.Unlock()
	response.Success(c, "success", true)
}
func (h *PromotionHandler) StartFlashSale(c *gin.Context) { h.setFlashStatus(c, "ongoing") }
func (h *PromotionHandler) EndFlashSale(c *gin.Context)   { h.setFlashStatus(c, "ended") }
func (h *PromotionHandler) setFlashStatus(c *gin.Context, st string) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	fs, ok := h.flash[id]
	if ok {
		fs.Status = st
	}
	h.mu.Unlock()
	if !ok {
		c.JSON(404, gin.H{"code": 404, "message": "秒杀活动不存在", "data": nil, "success": false})
		return
	}
	response.Success(c, "success", h.flashResp(fs))
}
func (h *PromotionHandler) ActiveFlashSales(c *gin.Context) {
	h.mu.Lock()
	list := []any{}
	for _, fs := range h.flash {
		if fs.Status == "ongoing" {
			list = append(list, h.flashResp(fs))
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", list)
}
func (h *PromotionHandler) OrderFlashSale(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	userID, _ := strconv.ParseInt(c.Query("userId"), 10, 64)
	qty, _ := strconv.Atoi(c.Query("quantity"))
	if qty == 0 {
		qty = 1
	}
	h.mu.Lock()
	fs, ok := h.flash[id]
	if !ok {
		h.mu.Unlock()
		c.JSON(404, gin.H{"code": 404, "message": "秒杀活动不存在", "data": nil, "success": false})
		return
	}
	if fs.Status != "ongoing" {
		h.mu.Unlock()
		c.JSON(500, gin.H{"code": 500, "message": "秒杀活动未进行中", "data": nil, "success": false})
		return
	}
	fs.SoldQuantity += qty
	order := flashOrder{ID: time.Now().UnixNano(), FlashSaleID: id, UserID: userID, Quantity: qty, TotalAmount: fs.FlashPrice * float64(qty)}
	h.flashOrders = append(h.flashOrders, order)
	h.mu.Unlock()
	c.JSON(201, gin.H{"code": 200, "message": "秒杀下单成功", "data": map[string]any{"flashSaleId": order.FlashSaleID, "userId": order.UserID, "quantity": order.Quantity, "totalAmount": order.TotalAmount}, "success": true})
}
func (h *PromotionHandler) FlashSaleOrders(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	list := []any{}
	for _, o := range h.flashOrders {
		if o.FlashSaleID == id {
			list = append(list, map[string]any{"flashSaleId": o.FlashSaleID, "userId": o.UserID, "quantity": o.Quantity, "totalAmount": o.TotalAmount})
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", list)
}
func (h *PromotionHandler) FlashSaleStats(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	fs, ok := h.flash[id]
	var orders []flashOrder
	for _, o := range h.flashOrders {
		if o.FlashSaleID == id {
			orders = append(orders, o)
		}
	}
	h.mu.Unlock()
	if !ok {
		c.JSON(404, gin.H{"code": 404, "message": "秒杀活动不存在", "data": nil, "success": false})
		return
	}
	var amount float64
	for _, o := range orders {
		amount += o.TotalAmount
	}
	response.Success(c, "success", map[string]any{"flashSaleId": id, "soldQuantity": fs.SoldQuantity, "remainingQuantity": fs.TotalQuantity - fs.SoldQuantity, "totalOrders": len(orders), "salesAmount": amount})
}
func (h *PromotionHandler) FlashSaleHistory(c *gin.Context) {
	uid, _ := strconv.ParseInt(c.Param("userId"), 10, 64)
	h.mu.Lock()
	list := []any{}
	for _, o := range h.flashOrders {
		if o.UserID == uid {
			list = append(list, map[string]any{"flashSaleId": o.FlashSaleID, "userId": o.UserID, "quantity": o.Quantity})
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"data": list})
}

// group buying
func (h *PromotionHandler) groupResp(g *groupBuy) map[string]any {
	return map[string]any{"id": g.ID, "merchantId": g.MerchantID, "productId": g.ProductID, "groupPrice": g.GroupPrice, "originalPrice": g.OriginalPrice, "minParticipants": g.MinParticipants, "maxParticipants": g.MaxParticipants, "status": g.Status}
}
func (h *PromotionHandler) CreateGroupBuying(c *gin.Context) {
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	g := &groupBuy{ID: h.id(), MerchantID: i64(body["merchantId"]), ProductID: i64(body["productId"]), GroupPrice: f64(body["groupPrice"]), OriginalPrice: f64(body["originalPrice"]), MinParticipants: int(i64(body["minParticipants"])), MaxParticipants: int(i64(body["maxParticipants"])), Status: "upcoming"}
	h.mu.Lock()
	h.groups[g.ID] = g
	h.mu.Unlock()
	c.JSON(201, gin.H{"code": 200, "message": "success", "data": h.groupResp(g), "success": true})
}
func (h *PromotionHandler) GetGroupBuying(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	g, ok := h.groups[id]
	h.mu.Unlock()
	if !ok {
		c.JSON(404, gin.H{"code": 404, "message": "拼团活动不存在", "data": nil, "success": false})
		return
	}
	response.Success(c, "success", h.groupResp(g))
}
func (h *PromotionHandler) ListGroupBuying(c *gin.Context) {
	h.mu.Lock()
	list := []any{}
	for _, g := range h.groups {
		list = append(list, h.groupResp(g))
	}
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"total": len(list), "data": list})
}
func (h *PromotionHandler) SearchGroupBuying(c *gin.Context) { h.ListGroupBuying(c) }
func (h *PromotionHandler) UpdateGroupBuying(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	g, ok := h.groups[id]
	h.mu.Unlock()
	if !ok {
		c.JSON(404, gin.H{"code": 404, "message": "拼团活动不存在", "data": nil, "success": false})
		return
	}
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	h.mu.Lock()
	if v, ok := body["groupPrice"]; ok {
		g.GroupPrice = f64(v)
	}
	h.mu.Unlock()
	response.Success(c, "success", h.groupResp(g))
}
func (h *PromotionHandler) DeleteGroupBuying(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	delete(h.groups, id)
	h.mu.Unlock()
	response.Success(c, "success", true)
}
func (h *PromotionHandler) BatchDeleteGroupBuying(c *gin.Context) {
	var ids []int64
	_ = c.ShouldBindJSON(&ids)
	h.mu.Lock()
	for _, id := range ids {
		delete(h.groups, id)
	}
	h.mu.Unlock()
	response.Success(c, "success", true)
}
func (h *PromotionHandler) StartGroupBuying(c *gin.Context) { h.setGroupStatus(c, "ongoing") }
func (h *PromotionHandler) EndGroupBuying(c *gin.Context)   { h.setGroupStatus(c, "ended") }
func (h *PromotionHandler) setGroupStatus(c *gin.Context, st string) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	g, ok := h.groups[id]
	if ok {
		g.Status = st
	}
	h.mu.Unlock()
	if !ok {
		c.JSON(404, gin.H{"code": 404, "message": "拼团活动不存在", "data": nil, "success": false})
		return
	}
	response.Success(c, "success", h.groupResp(g))
}
func (h *PromotionHandler) JoinGroupBuying(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	userID, _ := strconv.ParseInt(c.Query("userId"), 10, 64)
	h.mu.Lock()
	g, ok := h.groups[id]
	if !ok {
		h.mu.Unlock()
		c.JSON(404, gin.H{"code": 404, "message": "拼团活动不存在", "data": nil, "success": false})
		return
	}
	if g.Status != "ongoing" {
		h.mu.Unlock()
		c.JSON(500, gin.H{"code": 500, "message": "拼团活动未进行中", "data": nil, "success": false})
		return
	}
	leader := true
	for _, o := range h.groupOrders {
		if o.GroupID == id {
			leader = false
			break
		}
	}
	order := groupOrder{ID: time.Now().UnixNano(), GroupID: id, UserID: userID, IsLeader: leader}
	h.groupOrders = append(h.groupOrders, order)
	h.mu.Unlock()
	c.JSON(201, gin.H{"code": 200, "message": "参团成功", "data": map[string]any{"groupId": id, "userId": userID, "isLeader": leader}, "success": true})
}
func (h *PromotionHandler) GroupBuyingOrders(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	list := []any{}
	for _, o := range h.groupOrders {
		if o.GroupID == id {
			list = append(list, map[string]any{"groupId": o.GroupID, "userId": o.UserID, "isLeader": o.IsLeader})
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", list)
}
func (h *PromotionHandler) GroupBuyingStats(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	count := 0
	users := map[int64]bool{}
	for _, o := range h.groupOrders {
		if o.GroupID == id {
			count++
			users[o.UserID] = true
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"groupBuyingId": id, "orderCount": count, "totalParticipants": len(users), "totalGroups": 1})
}
func (h *PromotionHandler) GroupBuyingHistory(c *gin.Context) {
	uid, _ := strconv.ParseInt(c.Param("userId"), 10, 64)
	h.mu.Lock()
	list := []any{}
	for _, o := range h.groupOrders {
		if o.UserID == uid {
			list = append(list, map[string]any{"groupId": o.GroupID, "userId": o.UserID})
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"data": list})
}

// full reduction
func (h *PromotionHandler) fullResp(fr *fullReduction) map[string]any {
	return map[string]any{"id": fr.ID, "merchantId": fr.MerchantID, "activityName": fr.ActivityName, "activityType": fr.ActivityType, "thresholdAmount": fr.ThresholdAmount, "reductionAmount": fr.ReductionAmount, "maxDiscountAmount": fr.MaxDiscountAmount, "totalLimit": fr.TotalLimit, "status": fr.Status}
}
func (h *PromotionHandler) CreateFullReduction(c *gin.Context) {
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	fr := &fullReduction{ID: h.id(), MerchantID: i64(body["merchantId"]), ActivityName: str(body["activityName"]), ActivityType: int(i64(body["activityType"])), ThresholdAmount: f64(body["thresholdAmount"]), ReductionAmount: f64(body["reductionAmount"]), MaxDiscountAmount: f64(body["maxDiscountAmount"]), TotalLimit: int(i64(body["totalLimit"])), Status: 0}
	h.mu.Lock()
	h.fulls[fr.ID] = fr
	h.mu.Unlock()
	response.Success(c, "创建成功", h.fullResp(fr))
}
func (h *PromotionHandler) GetFullReduction(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	fr, ok := h.fulls[id]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 400, 400, "活动不存在")
		return
	}
	response.Success(c, "success", h.fullResp(fr))
}
func (h *PromotionHandler) ListFullReduction(c *gin.Context) {
	h.mu.Lock()
	list := []any{}
	for _, fr := range h.fulls {
		list = append(list, h.fullResp(fr))
	}
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"content": list})
}
func (h *PromotionHandler) UpdateFullReduction(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	fr, ok := h.fulls[id]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 400, 400, "活动不存在")
		return
	}
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	h.mu.Lock()
	if v := str(body["activityName"]); v != "" {
		fr.ActivityName = v
	}
	h.mu.Unlock()
	response.Success(c, "success", h.fullResp(fr))
}
func (h *PromotionHandler) DeleteFullReduction(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	delete(h.fulls, id)
	h.mu.Unlock()
	response.Success(c, "success", true)
}
func (h *PromotionHandler) StartFullReduction(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	fr, ok := h.fulls[id]
	if ok {
		fr.Status = 1
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 400, 400, "活动不存在")
		return
	}
	response.Success(c, "success", h.fullResp(fr))
}
func (h *PromotionHandler) EndFullReduction(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	fr, ok := h.fulls[id]
	if ok {
		fr.Status = 2
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 400, 400, "活动不存在")
		return
	}
	response.Success(c, "success", h.fullResp(fr))
}
func (h *PromotionHandler) CheckFullReduction(c *gin.Context) {
	pidStr := c.Query("promotionId")
	amtStr := c.Query("orderAmount")
	if pidStr == "" || amtStr == "" {
		c.JSON(500, gin.H{"code": 500, "message": "Required request parameter 'promotionId' for method parameter type Long is not present", "data": nil, "success": false})
		return
	}
	pid, _ := strconv.ParseInt(pidStr, 10, 64)
	amt, _ := strconv.ParseFloat(amtStr, 64)
	h.mu.Lock()
	fr, ok := h.fulls[pid]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 400, 400, "活动不存在")
		return
	}
	eligible := amt >= fr.ThresholdAmount
	discount := 0.0
	if eligible {
		discount = fr.ReductionAmount
		if fr.MaxDiscountAmount > 0 && discount > fr.MaxDiscountAmount {
			discount = fr.MaxDiscountAmount
		}
	}
	response.Success(c, "success", map[string]any{"eligible": eligible, "discount": discount})
}
func (h *PromotionHandler) CalculateFullReduction(c *gin.Context) {
	pidStr := c.Query("promotionId")
	amtStr := c.Query("orderAmount")
	if pidStr == "" || amtStr == "" {
		c.JSON(500, gin.H{"code": 500, "message": "Required request parameter 'promotionId' for method parameter type Long is not present", "data": nil, "success": false})
		return
	}
	pid, _ := strconv.ParseInt(pidStr, 10, 64)
	amt, _ := strconv.ParseFloat(amtStr, 64)
	h.mu.Lock()
	fr, ok := h.fulls[pid]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 400, 400, "活动不存在")
		return
	}
	discount := 0.0
	if amt >= fr.ThresholdAmount {
		discount = fr.ReductionAmount
		if fr.MaxDiscountAmount > 0 && discount > fr.MaxDiscountAmount {
			discount = fr.MaxDiscountAmount
		}
	}
	response.Success(c, "success", discount)
}

func str(v any) string  { s, _ := v.(string); return s }
func i64(v any) int64   { f, _ := v.(float64); return int64(f) }
func f64(v any) float64 { f, _ := v.(float64); return f }
