package service

import (
	"sync"
)

// PlatformService provides in-memory stubs for platform module.
type PlatformService struct {
	mu sync.Mutex

	configs   map[int64]*PlatformConfig
	configSeq int64
	history   map[int64][]PlatformConfigHistory

	warningRules []map[string]any
}

type PlatformConfig struct {
	ID          int64  `json:"id"`
	ConfigKey   string `json:"configKey"`
	ConfigValue string `json:"configValue"`
	ConfigType  string `json:"configType"`
	Description string `json:"description"`
	Module      string `json:"module"`
	Status      string `json:"status"`
	Version     int    `json:"version"`
}

type PlatformConfigHistory struct {
	ID         int64  `json:"id"`
	ConfigID   int64  `json:"configId"`
	ConfigKey  string `json:"configKey"`
	OldValue   string `json:"oldValue"`
	NewValue   string `json:"newValue"`
	ChangeType string `json:"changeType"`
}

func NewPlatformService() *PlatformService {
	s := &PlatformService{
		configs: map[int64]*PlatformConfig{},
		history: map[int64][]PlatformConfigHistory{},
	}
	s.warningRules = []map[string]any{
		{"ruleType": "revenue", "threshold": "100", "operator": "lt", "level": "high"},
		{"ruleType": "order", "threshold": "10", "operator": "lt", "level": "medium"},
		{"ruleType": "user", "threshold": "5", "operator": "lt", "level": "medium"},
		{"ruleType": "shop", "threshold": "3", "operator": "lt", "level": "low"},
		{"ruleType": "product", "threshold": "2", "operator": "lt", "level": "low"},
	}
	return s
}

// ---- Config center ----
func (s *PlatformService) CreateConfig(key, value, typ, module, desc, reason string) *PlatformConfig {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.configSeq++
	c := &PlatformConfig{ID: s.configSeq, ConfigKey: key, ConfigValue: value, ConfigType: typ, Module: module, Description: desc, Status: "active", Version: 1}
	s.configs[c.ID] = c
	s.history[c.ID] = append(s.history[c.ID], PlatformConfigHistory{ID: 1, ConfigID: c.ID, ConfigKey: key, OldValue: "", NewValue: value, ChangeType: "CREATE"})
	return c
}
func (s *PlatformService) UpdateConfig(id int64, key, value, typ, module, desc, reason string) *PlatformConfig {
	s.mu.Lock()
	defer s.mu.Unlock()
	c, ok := s.configs[id]
	if !ok {
		return nil
	}
	old := c.ConfigValue
	c.ConfigKey = key
	c.ConfigValue = value
	c.ConfigType = typ
	c.Module = module
	c.Description = desc
	c.Version++
	s.history[id] = append(s.history[id], PlatformConfigHistory{ID: int64(len(s.history[id]) + 1), ConfigID: id, ConfigKey: key, OldValue: old, NewValue: value, ChangeType: "UPDATE"})
	return c
}
func (s *PlatformService) GetConfigByKey(key string) *PlatformConfig {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, c := range s.configs {
		if c.ConfigKey == key {
			return c
		}
	}
	return nil
}
func (s *PlatformService) GetConfigValue(key string) (string, bool) {
	c := s.GetConfigByKey(key)
	if c == nil {
		return "", false
	}
	return c.ConfigValue, true
}
func (s *PlatformService) GetConfigHistory(id int64) []PlatformConfigHistory {
	s.mu.Lock()
	defer s.mu.Unlock()
	h := s.history[id]
	if h == nil {
		return []PlatformConfigHistory{}
	}
	return h
}
func (s *PlatformService) GetConfigsByModule(module string) []*PlatformConfig {
	s.mu.Lock()
	defer s.mu.Unlock()
	var out []*PlatformConfig
	for _, c := range s.configs {
		if c.Module == module {
			out = append(out, c)
		}
	}
	if out == nil {
		out = []*PlatformConfig{}
	}
	return out
}
func (s *PlatformService) QueryConfigs(module, key, status, typ string, pageNum, pageSize int) map[string]any {
	s.mu.Lock()
	defer s.mu.Unlock()
	var records []*PlatformConfig
	for _, c := range s.configs {
		if module != "" && c.Module != module {
			continue
		}
		if key != "" && c.ConfigKey != key {
			continue
		}
		records = append(records, c)
	}
	if records == nil {
		records = []*PlatformConfig{}
	}
	total := len(records)
	if pageNum < 1 {
		pageNum = 1
	}
	if pageSize < 1 {
		pageSize = 10
	}
	return map[string]any{
		"records":  records,
		"total":    total,
		"pageNum":  pageNum,
		"pageSize": pageSize,
		"pages":    0,
	}
}
func (s *PlatformService) GetConfigByID(id int64) *PlatformConfig {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.configs[id]
}
func (s *PlatformService) DeleteConfig(id int64) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, ok := s.configs[id]; !ok {
		return false
	}
	delete(s.configs, id)
	return true
}

// ---- Warnings rules ----
func (s *PlatformService) GetWarningRules() []map[string]any {
	s.mu.Lock()
	defer s.mu.Unlock()
	out := make([]map[string]any, len(s.warningRules))
	copy(out, s.warningRules)
	return out
}
func (s *PlatformService) UpdateWarningRule(ruleType, threshold, operator, level string) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, r := range s.warningRules {
		if r["ruleType"] == ruleType {
			if threshold != "" {
				r["threshold"] = threshold
			}
			if operator != "" {
				r["operator"] = operator
			}
			if level != "" {
				r["level"] = level
			}
			return true
		}
	}
	return true
}

// ---- Data overview ----
func (s *PlatformService) DataOverview() map[string]any {
	return map[string]any{
		"totalUsers": 0, "todayNewUsers": 0, "totalMerchants": 0, "pendingMerchants": 0,
		"todayOrders": 0, "todayServiceOrders": 0, "todayProductOrders": 0,
		"monthRevenue": 0, "monthServiceRevenue": 0, "monthProductRevenue": 0,
		"totalOrders": 0, "totalReviews": 0, "averageRating": 0,
		"activeMerchants": 0, "activeUsers": 0,
	}
}
func (s *PlatformService) DataExportResponse() map[string]any {
	return map[string]any{
		"status":   "SUCCESS",
		"fileName": "export.xlsx",
		"fileSize": 1024,
		"fileUrl":  "/files/export.xlsx",
	}
}
