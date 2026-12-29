package service

import (
	"context"

	"petshop-go/pkg/apperr"
)

// ExceptionService provides stub implementations matching Java exception services.
type ExceptionService struct{}

func NewExceptionService() *ExceptionService { return &ExceptionService{} }

// ---- Exception records ----
func (s *ExceptionService) ListExceptions(_ context.Context) map[string]any {
	return map[string]any{"list": []any{}, "total": 0, "pageNum": 1, "pageSize": 20}
}
func (s *ExceptionService) GetException(_ context.Context, id int64) (any, error) {
	return nil, apperr.Internal("异常记录不存在")
}
func (s *ExceptionService) Assign(_ context.Context, id, handlerID int64, handlerName, remark string) bool {
	return true
}
func (s *ExceptionService) Resolve(_ context.Context, id int64, solution string, handlerID int64, handlerName string) map[string]any {
	return map[string]any{"success": true, "message": "解决成功"}
}
func (s *ExceptionService) Close(_ context.Context, id int64, remark string, handlerID int64) {}
func (s *ExceptionService) Escalate(_ context.Context, id int64, reason string) any           { return nil }
func (s *ExceptionService) GetPendingExceptions(_ context.Context, businessType string, limit int) []any {
	return []any{}
}
func (s *ExceptionService) GetOverdueExceptions(_ context.Context) []any   { return []any{} }
func (s *ExceptionService) GetStatistics(_ context.Context) map[string]any { return map[string]any{} }
func (s *ExceptionService) GetProgress(_ context.Context, id int64) map[string]any {
	return map[string]any{}
}
func (s *ExceptionService) ExportExceptions(_ context.Context, ids []int64, format string) []byte {
	return nil
}

// ---- Exception rules ----
func (s *ExceptionService) GetRule(_ context.Context, id int64) any { return nil }
func (s *ExceptionService) ListRules(_ context.Context) []any       { return []any{} }
func (s *ExceptionService) ActiveRules(_ context.Context) []any     { return []any{} }
func (s *ExceptionService) RuleStatistics(_ context.Context, id int64) map[string]any {
	return map[string]any{}
}
func (s *ExceptionService) RuleRanking(_ context.Context) []any { return []any{} }
func (s *ExceptionService) RuleVersions(_ context.Context, id int64) error {
	return apperr.Internal("规则不存在")
}
func (s *ExceptionService) CreateRule(_ context.Context) any            { return nil }
func (s *ExceptionService) UpgradeRule(_ context.Context, id int64) any { return nil }
func (s *ExceptionService) UpdateRule(_ context.Context) error {
	return apperr.Internal("更新失败")
}
func (s *ExceptionService) DeleteRule(_ context.Context, id int64) error {
	return apperr.Internal("删除失败")
}

// ---- Order exceptions ----
func (s *ExceptionService) ReportOrderException(_ context.Context) any { return nil }
func (s *ExceptionService) HandleOrderException(_ context.Context, id int64, solution string, handlerID int64, handlerName string) any {
	return nil
}
func (s *ExceptionService) CompensateOrderException(_ context.Context, id int64, compensationType string, amount float64) any {
	return nil
}
func (s *ExceptionService) OrderStatistics(_ context.Context) map[string]any {
	return map[string]any{"totalCount": 0, "pendingCount": 0, "processingCount": 0, "resolvedCount": 0}
}
func (s *ExceptionService) MyOrderExceptions(_ context.Context, pageNum, pageSize int) []any {
	return []any{}
}

// ---- Audit log ----
func (s *ExceptionService) ListAuditLogs(_ context.Context) []any             { return []any{} }
func (s *ExceptionService) GetAuditLogDetail(_ context.Context, id int64) any { return nil }
func (s *ExceptionService) SensitiveLogs(_ context.Context) []any             { return []any{} }
func (s *ExceptionService) HighRiskLogs(_ context.Context) []any              { return []any{} }
func (s *ExceptionService) AuditStatistics(_ context.Context) map[string]any  { return map[string]any{} }
func (s *ExceptionService) ExportAuditLogs(_ context.Context, ids []int64, format string) []byte {
	return nil
}
