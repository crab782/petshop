package service

import (
	"errors"
	"sync"
)

var (
	ErrConfigNotFound = errors.New("config not found")
)

type SystemService struct {
	mu      sync.RWMutex
	config  map[string]string
	email   map[string]string
	sms     map[string]string
	payment map[string]string
	upload  map[string]string
}

func NewSystemService() *SystemService {
	return &SystemService{
		config: map[string]string{
			"site_name":        "宠物服务平台",
			"site_url":        "https://pet-service.com",
			"customer_service": "400-123-4567",
			"copyright":       "Copyright © 2024",
		},
		email: map[string]string{
			"host":     "smtp.example.com",
			"port":     "587",
			"username": "noreply@example.com",
			"from":     "宠物服务平台",
		},
		sms: map[string]string{
			"provider": "aliyun",
			"sign_name": "宠物服务平台",
		},
		payment: map[string]string{
			"provider":    "alipay",
			"merchant_id": "",
		},
		upload: map[string]string{
			"max_size":    "10485760",
			"allow_types": "jpg,jpeg,png,gif,mp4,mp3",
		},
	}
}

func (s *SystemService) GetSystemConfig() map[string]string {
	s.mu.RLock()
	defer s.mu.RUnlock()
	config := make(map[string]string)
	for k, v := range s.config {
		config[k] = v
	}
	return config
}

func (s *SystemService) UpdateSystemConfig(key, value string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.config[key] = value
	return nil
}

func (s *SystemService) GetSystemSettings() map[string]map[string]string {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return map[string]map[string]string{
		"email":   s.email,
		"sms":     s.sms,
		"payment": s.payment,
		"upload":  s.upload,
	}
}

func (s *SystemService) UpdateSystemSettings(settings map[string]string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	for key, value := range settings {
		switch key {
		case "site_name", "site_url", "customer_service", "copyright":
			s.config[key] = value
		case "email_host", "email_port", "email_username", "email_from":
			s.email[key[6:]] = value
		case "sms_provider", "sms_sign_name":
			s.sms[key[4:]] = value
		case "payment_provider", "payment_merchant_id":
			s.payment[key[8:]] = value
		case "upload_max_size", "upload_allow_types":
			s.upload[key[7:]] = value
		}
	}
	return nil
}

func (s *SystemService) GetEmailSettings() map[string]string {
	s.mu.RLock()
	defer s.mu.RUnlock()
	settings := make(map[string]string)
	for k, v := range s.email {
		settings[k] = v
	}
	return settings
}

func (s *SystemService) GetSMSSettings() map[string]string {
	s.mu.RLock()
	defer s.mu.RUnlock()
	settings := make(map[string]string)
	for k, v := range s.sms {
		settings[k] = v
	}
	return settings
}

func (s *SystemService) GetPaymentSettings() map[string]string {
	s.mu.RLock()
	defer s.mu.RUnlock()
	settings := make(map[string]string)
	for k, v := range s.payment {
		settings[k] = v
	}
	return settings
}

func (s *SystemService) GetUploadSettings() map[string]string {
	s.mu.RLock()
	defer s.mu.RUnlock()
	settings := make(map[string]string)
	for k, v := range s.upload {
		settings[k] = v
	}
	return settings
}
