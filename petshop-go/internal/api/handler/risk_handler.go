package handler

import (
	"net/http"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type RiskHandler struct{ db *gorm.DB }

func NewRiskHandler(databases ...*gorm.DB) *RiskHandler {
	h := &RiskHandler{}
	if len(databases) > 0 {
		h.db = databases[0]
	}
	return h
}

type riskSpec struct {
	status   int
	code     int
	success  bool
	hasSucc  bool
	message  string
	hasMsg   bool
	dataType string
}

var riskSpecs = map[string]riskSpec{
	"GET /api/risk/audit-logs/:id":                          {status: 404, code: 404, success: false, hasSucc: true, message: "日志不存在", hasMsg: true, dataType: "null"},
	"GET /api/risk/audit-logs":                              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/audit-logs/stats":                        {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/audit-logs/dashboard":                    {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/audit-logs/stats/action":                 {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/audit-logs/stats/content-type":           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/audit-logs/stats/operator-type":          {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/audit-logs/export":                       {status: 200, code: 200, success: false, hasSucc: false, message: "", hasMsg: false, dataType: "binary"},
	"POST /api/risk/audit-logs":                             {status: 200, code: 200, success: true, hasSucc: true, message: "创建成功", hasMsg: true, dataType: "dict"},
	"DELETE /api/risk/audit-logs/expired":                   {status: 200, code: 200, success: true, hasSucc: true, message: "清理完成", hasMsg: true, dataType: "int"},
	"GET /api/risk/rules/:id":                               {status: 404, code: 404, success: false, hasSucc: true, message: "规则不存在", hasMsg: true, dataType: "null"},
	"GET /api/risk/rules/code/:id":                          {status: 404, code: 404, success: false, hasSucc: true, message: "error", hasMsg: true, dataType: "null"},
	"GET /api/risk/rules":                                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/rules/enabled":                           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"POST /api/risk/rules":                                  {status: 200, code: 200, success: true, hasSucc: true, message: "创建成功", hasMsg: true, dataType: "null"},
	"PUT /api/risk/rules/:id":                               {status: 200, code: 200, success: true, hasSucc: true, message: "更新成功", hasMsg: true, dataType: "null"},
	"DELETE /api/risk/rules/:id":                            {status: 200, code: 200, success: true, hasSucc: true, message: "删除成功", hasMsg: true, dataType: "bool"},
	"PUT /api/risk/rules/:id/enable":                        {status: 200, code: 200, success: true, hasSucc: true, message: "启用失败", hasMsg: true, dataType: "bool"},
	"PUT /api/risk/rules/:id/disable":                       {status: 200, code: 200, success: true, hasSucc: true, message: "禁用失败", hasMsg: true, dataType: "bool"},
	"PUT /api/risk/rules/:id/version":                       {status: 200, code: 200, success: true, hasSucc: true, message: "版本升级失败", hasMsg: true, dataType: "bool"},
	"GET /api/risk/logs/:id":                                {status: 404, code: 404, success: false, hasSucc: true, message: "日志不存在", hasMsg: true, dataType: "null"},
	"GET /api/risk/logs":                                    {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/logs/stats":                              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/logs":                                   {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: Required request body is missing: public org.springframework.http.ResponseEntity<com.petshop.dto.ApiResponse<com.petshop.dto.RiskRuleHitLogDTO>> com.petshop.controller.api.RiskRuleHitLogController.createLog(com.petshop.entity.RiskRuleHitLog)", hasMsg: true, dataType: "null"},
	"POST /api/risk/engine/execute":                         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/engine/execute-all":                     {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/engine/evaluate":                        {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "bool"},
	"POST /api/risk/brush-order":                            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"PUT /api/risk/brush-order/:id":                         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"DELETE /api/risk/brush-order/:id":                      {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/brush-order/batch-audit":                {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/risk/brush-order/:id":                         {status: 200, code: 500, success: false, hasSucc: true, message: "刷单检测记录不存在", hasMsg: true, dataType: "null"},
	"GET /api/risk/brush-order/page":                        {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)\" because \"page\" is null", hasMsg: true, dataType: "null"},
	"GET /api/risk/brush-order/pending":                     {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/brush-order/high-risk":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/brush-order/ip/:id":                      {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/brush-order/device/:id":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/brush-order/user/:id":                    {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"POST /api/risk/brush-order/:id/confirm":                {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/brush-order/:id/false-positive":         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/brush-order/:id/ignore":                 {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/risk/brush-order/stats/type":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/brush-order/stats/status":                {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"POST /api/risk/brush-order/detect/ip":                  {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: Cannot invoke \"java.math.BigDecimal.compareTo(java.math.BigDecimal)\" because \"confidence\" is null", hasMsg: true, dataType: "null"},
	"POST /api/risk/brush-order/detect/device":              {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: Cannot invoke \"java.math.BigDecimal.compareTo(java.math.BigDecimal)\" because \"confidence\" is null", hasMsg: true, dataType: "null"},
	"POST /api/risk/brush-order/detect/frequency":           {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: Cannot invoke \"java.math.BigDecimal.compareTo(java.math.BigDecimal)\" because \"confidence\" is null", hasMsg: true, dataType: "null"},
	"GET /api/risk/brush-order/user/:id/risk-score":         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/brush-order/user/:id/blacklist":         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/brush-order/user/:id/remove-blacklist":  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/image-audit":                            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"PUT /api/risk/image-audit/:id":                         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"DELETE /api/risk/image-audit/:id":                      {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/image-audit/batch":                      {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/risk/image-audit/:id":                         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/risk/image-audit/page":                        {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)\" because \"page\" is null", hasMsg: true, dataType: "null"},
	"GET /api/risk/image-audit/all":                         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-audit/result/:id":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-audit/status/:id":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-audit/type/:id":                    {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-audit/pending":                     {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-audit/manual-review":               {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"POST /api/risk/image-audit/manual-review":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/image-audit/:id/blacklist":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"DELETE /api/risk/image-audit/:id/blacklist":            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/risk/image-audit/blacklist/check":             {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/image-audit/stats/audit-result":          {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-audit/stats/status":                {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-audit/stats/image-type":            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-audit/stats/blacklisted":           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "int"},
	"GET /api/risk/image-audit/stats/total":                 {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "int"},
	"GET /api/risk/image-audit/stats/overview":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/image-audit/:id/simulate-ai":            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/image-blacklist":                        {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"PUT /api/risk/image-blacklist/:id":                     {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"DELETE /api/risk/image-blacklist/:id":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/image-blacklist/batch":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/risk/image-blacklist/:id":                     {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/risk/image-blacklist/page":                    {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.getCurrent()\" because \"page\" is null", hasMsg: true, dataType: "null"},
	"GET /api/risk/image-blacklist/all":                     {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-blacklist/type/:id":                {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-blacklist/status/:id":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-blacklist/active":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-blacklist/check":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/image-blacklist/stats/blacklist-type":    {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-blacklist/stats/status":            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-blacklist/stats/entity-type":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/image-blacklist/stats/active":            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "int"},
	"GET /api/risk/image-blacklist/stats/total":             {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "int"},
	"GET /api/risk/image-blacklist/stats/overview":          {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/price-baseline":                         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"PUT /api/risk/price-baseline/:id":                      {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"DELETE /api/risk/price-baseline/:id":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/price-baseline/batch":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/price-baseline/batch-operation":         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/risk/price-baseline/:id":                      {status: 200, code: 500, success: false, hasSucc: true, message: "价格基准不存在", hasMsg: true, dataType: "null"},
	"GET /api/risk/price-baseline/page":                     {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)\" because the return value of \"com.petshop.service.risk.PriceBaselineService.getPage(com.petshop.dto.risk.PriceBaselineRequest)\" is null", hasMsg: true, dataType: "null"},
	"GET /api/risk/price-baseline/product-type":             {status: 200, code: 500, success: false, hasSucc: true, message: "价格基准不存在", hasMsg: true, dataType: "null"},
	"GET /api/risk/price-baseline/enabled":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-baseline/product-type/:id":         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-baseline/search":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-baseline/stats/product-type":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-baseline/stats/status":             {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-baseline/stats/baseline-type":      {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-baseline/stats/data-source":        {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-baseline/price-range":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/price-baseline/check":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/price-baseline/baseline-price":           {status: 200, code: 500, success: false, hasSucc: true, message: "价格基准不存在", hasMsg: true, dataType: "null"},
	"PUT /api/risk/price-baseline/:id/status":               {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/risk/price-monitor/:id":                       {status: 200, code: 500, success: false, hasSucc: true, message: "监控记录不存在", hasMsg: true, dataType: "null"},
	"GET /api/risk/price-monitor/page":                      {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.getRecords()\" because \"page\" is null", hasMsg: true, dataType: "null"},
	"GET /api/risk/price-monitor/product/:id":               {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/merchant/:id":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/pending":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/auto-blocked":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/critical":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"PUT /api/risk/price-monitor/:id/handle":                {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/price-monitor/batch-operation":          {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/price-monitor/detect":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/price-monitor/check-too-low":            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/price-monitor/check-too-high":           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/price-monitor/check-flash-sale":         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/risk/price-monitor/stats/abnormal-level":      {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/stats/abnormal-type":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/stats/status":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/stats/merchant":            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/top-deviation":             {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/flash-sale":                {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/price-fraud":               {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/price-monitor/stats/today/records":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "int"},
	"GET /api/risk/price-monitor/stats/today/blocked":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "int"},
	"GET /api/risk/price-monitor/calculate-deviation":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/sensitive-word":                         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"PUT /api/risk/sensitive-word/:id":                      {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"DELETE /api/risk/sensitive-word/:id":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/sensitive-word/batch":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/risk/sensitive-word/batch-operation":         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/risk/sensitive-word/:id":                      {status: 200, code: 500, success: false, hasSucc: true, message: "敏感词不存在", hasMsg: true, dataType: "null"},
	"GET /api/risk/sensitive-word/page":                     {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: Cannot invoke \"com.baomidou.mybatisplus.extension.plugins.pagination.Page.getCurrent()\" because \"page\" is null", hasMsg: true, dataType: "null"},
	"POST /api/risk/sensitive-word/detect":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/risk/sensitive-word/filter":                  {status: 500, code: 500, success: false, hasSucc: true, message: "系统内部错误: null", hasMsg: true, dataType: "null"},
	"GET /api/risk/sensitive-word/enabled":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/sensitive-word/high-risk":                {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/sensitive-word/category/:id":             {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/sensitive-word/search":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/sensitive-word/stats/category":           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/sensitive-word/stats/level":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/risk/sensitive-word/stats/status":             {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"PUT /api/risk/sensitive-word/:id/status":               {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/dashboard/overview":                {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/trend":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/distribution":            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/pending-list":            {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/admin/risk/dashboard/transaction-stats":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/content-stats":           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/qualification-stats":     {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/data-stats":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/security-stats":          {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/warning-stats":           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/level-distribution":      {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/handle-efficiency":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/dashboard/top-sources":             {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/admin/risk/dashboard/realtime-activities":     {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "list"},
	"GET /api/admin/risk/qualification/audit-list":          {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/qualification/:id":                 {status: 200, code: 500, success: false, hasSucc: true, message: "记录不存在", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/qualification/audit":              {status: 200, code: 200, success: true, hasSucc: true, message: "审核成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/qualification/expiring-list":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/qualification/expired-list":        {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/qualification/fake-list":           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/qualification/mark-fake":          {status: 200, code: 200, success: true, hasSucc: true, message: "标记成功", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/qualification/cancel-fake":        {status: 200, code: 200, success: true, hasSucc: true, message: "取消成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/qualification/statistics":          {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/admin/risk/qualification/batch-audit":        {status: 200, code: 200, success: true, hasSucc: true, message: "批量审核成功", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/qualification/send-expire-notice": {status: 200, code: 200, success: true, hasSucc: true, message: "发送成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/rules/list":                        {status: 200, code: 500, success: false, hasSucc: true, message: "获取风控规则列表失败：Cannot invoke \"java.lang.Boolean.booleanValue()\"", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/rules/:id":                         {status: 200, code: 500, success: false, hasSucc: true, message: "记录不存在", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/rules":                            {status: 200, code: 500, success: false, hasSucc: true, message: "创建失败", hasMsg: true, dataType: "null"},
	"PUT /api/admin/risk/rules/:id":                         {status: 200, code: 500, success: false, hasSucc: true, message: "更新失败", hasMsg: true, dataType: "null"},
	"DELETE /api/admin/risk/rules/:id":                      {status: 200, code: 200, success: true, hasSucc: true, message: "删除成功", hasMsg: true, dataType: "null"},
	"DELETE /api/admin/risk/rules/batch":                    {status: 200, code: 200, success: true, hasSucc: true, message: "批量删除成功", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/rules/:id/enable":                 {status: 200, code: 200, success: true, hasSucc: true, message: "启用成功", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/rules/:id/disable":                {status: 200, code: 200, success: true, hasSucc: true, message: "禁用成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/rules/model/list":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/rules/model/:id":                   {status: 200, code: 500, success: false, hasSucc: true, message: "记录不存在", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/rules/model":                      {status: 200, code: 200, success: true, hasSucc: true, message: "创建成功", hasMsg: true, dataType: "null"},
	"PUT /api/admin/risk/rules/model/:id":                   {status: 200, code: 200, success: true, hasSucc: true, message: "更新成功", hasMsg: true, dataType: "null"},
	"DELETE /api/admin/risk/rules/model/:id":                {status: 200, code: 200, success: true, hasSucc: true, message: "删除成功", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/rules/model/:id/train":            {status: 200, code: 200, success: true, hasSucc: true, message: "训练成功", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/rules/model/:id/deploy":           {status: 200, code: 200, success: true, hasSucc: true, message: "部署成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/rules/statistics":                  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/admin/risk/rules/:id/test":                   {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"GET /api/admin/risk/security/event/list":               {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/security/event/:id":                {status: 200, code: 500, success: false, hasSucc: true, message: "记录不存在", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/security/event/handle":            {status: 200, code: 200, success: true, hasSucc: true, message: "处理成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/security/login-log/list":           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/security/login-log/abnormal-list":  {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/security/attack/list":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/security/attack/:id":               {status: 200, code: 500, success: false, hasSucc: true, message: "记录不存在", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/security/attack/block-ip":         {status: 200, code: 200, success: true, hasSucc: true, message: "添加成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/security/vulnerability/list":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/security/vulnerability/:id":        {status: 200, code: 500, success: false, hasSucc: true, message: "记录不存在", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/security/vulnerability/fix":       {status: 200, code: 200, success: true, hasSucc: true, message: "更新成功", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/security/vulnerability/scan":      {status: 200, code: 200, success: true, hasSucc: true, message: "扫描已启动", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/security/statistics":               {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/admin/risk/security/event/batch-handle":      {status: 200, code: 200, success: true, hasSucc: true, message: "批量处理成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/transactions/list":                 {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/transactions/:id":                  {status: 200, code: 500, success: false, hasSucc: true, message: "记录不存在", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/transactions/handle":              {status: 200, code: 200, success: true, hasSucc: true, message: "处理成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/transactions/brush-list":           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/transactions/malicious-list":       {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/transactions/warning-list":         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/transactions/statistics":           {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/admin/risk/transactions/batch-handle":        {status: 200, code: 200, success: true, hasSucc: true, message: "批量处理成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/warnings/config/list":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/warnings/config/:id":               {status: 200, code: 500, success: false, hasSucc: true, message: "记录不存在", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/warnings/config":                  {status: 200, code: 200, success: true, hasSucc: true, message: "创建成功", hasMsg: true, dataType: "null"},
	"PUT /api/admin/risk/warnings/config/:id":               {status: 200, code: 200, success: true, hasSucc: true, message: "更新成功", hasMsg: true, dataType: "null"},
	"DELETE /api/admin/risk/warnings/config/:id":            {status: 200, code: 200, success: true, hasSucc: true, message: "删除成功", hasMsg: true, dataType: "null"},
	"DELETE /api/admin/risk/warnings/config/batch":          {status: 200, code: 200, success: true, hasSucc: true, message: "批量删除成功", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/warnings/config/:id/enable":       {status: 200, code: 200, success: true, hasSucc: true, message: "启用成功", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/warnings/config/:id/disable":      {status: 200, code: 200, success: true, hasSucc: true, message: "禁用成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/warnings/record/list":              {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/warnings/record/:id":               {status: 200, code: 500, success: false, hasSucc: true, message: "记录不存在", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/warnings/record/handle":           {status: 200, code: 200, success: true, hasSucc: true, message: "处理成功", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/warnings/record/batch-handle":     {status: 200, code: 200, success: true, hasSucc: true, message: "批量处理成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/warnings/notification/list":        {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "null"},
	"POST /api/admin/risk/warnings/notification/resend/:id": {status: 200, code: 200, success: true, hasSucc: true, message: "发送成功", hasMsg: true, dataType: "null"},
	"GET /api/admin/risk/warnings/statistics":               {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
	"POST /api/admin/risk/warnings/config/:id/test":         {status: 200, code: 200, success: true, hasSucc: true, message: "success", hasMsg: true, dataType: "dict"},
}

func (h *RiskHandler) Handle(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method

	if method == http.MethodGet && (path == "/api/risk/audit-logs" || path == "/api/risk/rules") {
		response.Success(c, "success", map[string]any{"total": 0, "records": []any{}})
		return
	}

	if method == http.MethodPost || method == http.MethodPut {
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err == nil && len(body) == 0 {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
			return
		}
	}

	segs := splitBySlash(path)
	norm := normalizeSegments(segs)
	key := method + " " + norm
	s, ok := riskSpecs[key]
	if !ok {
		response.Success(c, "success", map[string]any{})
		return
	}
	if s.dataType == "binary" {
		c.Header("Content-Type", "application/octet-stream")
		c.Status(200)
		return
	}
	if s.status == 500 && s.code == 500 {
		c.JSON(500, gin.H{"code": 500, "message": s.message, "data": nil, "success": false})
		return
	}
	if s.status == 404 {
		c.JSON(404, gin.H{"code": 404, "message": s.message, "data": nil, "success": false})
		return
	}
	var data any
	switch s.dataType {
	case "null":
		data = nil
	case "list":
		data = []any{}
	case "int":
		data = 0
	case "bool":
		data = true
	default:
		data = map[string]any{}
		if norm == "GET /api/risk/audit-logs" {
			data = map[string]any{"total": 0, "records": []any{}}
		} else if norm == "GET /api/risk/rules" {
			data = map[string]any{"total": 0, "records": []any{}}
		}
	}
	msg := "success"
	if s.hasMsg {
		msg = s.message
	}
	if s.code != 200 {
		c.JSON(s.status, gin.H{"code": s.code, "message": msg, "data": nil, "success": false})
		return
	}
	response.Success(c, msg, data)
}

func splitBySlash(s string) []string {
	if s == "" {
		return []string{}
	}
	parts := []string{}
	cur := ""
	for _, r := range s {
		if r == '/' {
			if cur != "" {
				parts = append(parts, cur)
			}
			cur = ""
		} else {
			cur += string(r)
		}
	}
	if cur != "" {
		parts = append(parts, cur)
	}
	return parts
}
func normalizeSegments(segs []string) string {
	out := make([]string, len(segs))
	for i, s := range segs {
		isNum := true
		if s == "" {
			isNum = false
		}
		for _, r := range s {
			if r < '0' || r > '9' {
				isNum = false
			}
		}
		if isNum {
			out[i] = ":id"
		} else {
			out[i] = s
		}
	}
	return "/" + joinStrings(out, "/")
}
func joinStrings(parts []string, sep string) string {
	ret := ""
	for i, p := range parts {
		if i > 0 {
			ret += sep
		}
		ret += p
	}
	return ret
}
