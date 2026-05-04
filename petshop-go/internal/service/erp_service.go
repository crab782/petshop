package service

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"sync"
	"time"
)

type ERPService struct {
	baseURL    string
	apiKey     string
	httpClient *http.Client
	mu         sync.RWMutex
	syncStatus map[string]string
}

func NewERPService(baseURL, apiKey string) *ERPService {
	return &ERPService{
		baseURL: baseURL,
		apiKey:  apiKey,
		httpClient: &http.Client{
			Timeout: 30 * time.Second,
		},
		syncStatus: make(map[string]string),
	}
}

type ERPOrder struct {
	OrderID      string    `json:"order_id"`
	CustomerName string    `json:"customer_name"`
	TotalAmount  float64   `json:"total_amount"`
	Status       string    `json:"status"`
	Items        []ERPItem `json:"items"`
	CreatedAt    time.Time `json:"created_at"`
}

type ERPItem struct {
	ProductID   string  `json:"product_id"`
	ProductName string  `json:"product_name"`
	Quantity    int     `json:"quantity"`
	Price       float64 `json:"price"`
}

type ERPInventory struct {
	ProductID   string `json:"product_id"`
	ProductName string `json:"product_name"`
	Stock       int    `json:"stock"`
	WarehouseID string `json:"warehouse_id"`
}

type ERPSalesReport struct {
	Date        string  `json:"date"`
	TotalSales  float64 `json:"total_sales"`
	OrderCount  int     `json:"order_count"`
	TopProducts []ERPItem `json:"top_products"`
}

func (s *ERPService) SyncOrders(orders []ERPOrder) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	s.syncStatus["orders"] = "syncing"

	data, err := json.Marshal(orders)
	if err != nil {
		s.syncStatus["orders"] = "failed"
		return err
	}

	req, err := http.NewRequest("POST", s.baseURL+"/api/erp/orders/sync", io.NopCloser(nil))
	if err != nil {
		s.syncStatus["orders"] = "failed"
		return err
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-API-Key", s.apiKey)
	req.Body = io.NopCloser(nil)

	resp, err := s.httpClient.Do(req)
	if err != nil {
		s.syncStatus["orders"] = "failed"
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		s.syncStatus["orders"] = "failed"
		return fmt.Errorf("ERP sync failed with status: %d", resp.StatusCode)
	}

	s.syncStatus["orders"] = "synced"
	return nil
}

func (s *ERPService) GetInventory() ([]ERPInventory, error) {
	req, err := http.NewRequest("GET", s.baseURL+"/api/erp/inventory", nil)
	if err != nil {
		return nil, err
	}

	req.Header.Set("X-API-Key", s.apiKey)

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("failed to get inventory: %d", resp.StatusCode)
	}

	var inventory []ERPInventory
	if err := json.NewDecoder(resp.Body).Decode(&inventory); err != nil {
		return nil, err
	}

	return inventory, nil
}

func (s *ERPService) UpdateInventory(productID string, stock int) error {
	data := map[string]interface{}{
		"product_id": productID,
		"stock":      stock,
	}

	jsonData, err := json.Marshal(data)
	if err != nil {
		return err
	}

	req, err := http.NewRequest("PUT", s.baseURL+"/api/erp/inventory", nil)
	if err != nil {
		return err
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-API-Key", s.apiKey)
	req.Body = io.NopCloser(nil)

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("failed to update inventory: %d", resp.StatusCode)
	}

	return nil
}

func (s *ERPService) GetSalesReport(startDate, endDate string) (*ERPSalesReport, error) {
	url := fmt.Sprintf("%s/api/erp/reports/sales?start=%s&end=%s", s.baseURL, startDate, endDate)

	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		return nil, err
	}

	req.Header.Set("X-API-Key", s.apiKey)

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("failed to get sales report: %d", resp.StatusCode)
	}

	var report ERPSalesReport
	if err := json.NewDecoder(resp.Body).Decode(&report); err != nil {
		return nil, err
	}

	return &report, nil
}

func (s *ERPService) GetSyncStatus() map[string]string {
	s.mu.RLock()
	defer s.mu.RUnlock()
	status := make(map[string]string)
	for k, v := range s.syncStatus {
		status[k] = v
	}
	return status
}

func (s *ERPService) ExportData(dataType string) ([]byte, error) {
	url := fmt.Sprintf("%s/api/erp/export/%s", s.baseURL, dataType)

	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		return nil, err
	}

	req.Header.Set("X-API-Key", s.apiKey)

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("failed to export data: %d", resp.StatusCode)
	}

	return io.ReadAll(resp.Body)
}
