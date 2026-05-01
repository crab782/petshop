package com.petshop.integration.data.adapter;

import com.petshop.integration.data.DataAdapter;
import com.petshop.integration.data.DataConfig;
import com.petshop.integration.data.DataRequest;
import com.petshop.integration.data.DataResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.cache.annotation.Cacheable;

import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class IndustryDataAdapter implements DataAdapter<Map<String, Object>> {
    
    private static final String ADAPTER_TYPE = "INDUSTRY";
    
    private final DataConfig dataConfig;
    
    private final RestTemplate restTemplate = new RestTemplate();
    
    private boolean available = true;
    
    @Override
    public DataResult<Map<String, Object>> query(DataRequest request) {
        try {
            String operation = request.getOperation();
            
            switch (operation != null ? operation : "QUERY") {
                case "PRICE":
                    return queryMarketPrice(request);
                case "TREND":
                    return queryTrendAnalysis(request);
                case "REPORT":
                    return queryDataReport(request);
                default:
                    return DataResult.error("INVALID_OPERATION", "Use queryList for list operations");
            }
        } catch (Exception e) {
            log.error("Query failed for IndustryDataAdapter", e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    @Override
    @Cacheable(value = "industryCache", key = "#id")
    public DataResult<Map<String, Object>> queryById(String id) {
        if (!dataConfig.getIndustry().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Industry adapter is disabled");
        }
        
        try {
            String url = dataConfig.getIndustry().getApiUrl() + "/industry/" + id;
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return DataResult.success(response.getBody());
            }
            
            return DataResult.error("NOT_FOUND", "Industry data not found with id: " + id);
        } catch (Exception e) {
            log.error("Failed to query industry data by id: {}", id, e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    @Override
    @SuppressWarnings("unchecked")
    public DataResult<List<Map<String, Object>>> queryList(DataRequest request) {
        if (!dataConfig.getIndustry().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Industry adapter is disabled");
        }
        
        try {
            String url = dataConfig.getIndustry().getApiUrl() + "/industry";
            
            if (request.getPageNum() != null && request.getPageSize() != null) {
                url += "?page=" + request.getPageNum() + "&limit=" + request.getPageSize();
            }
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<List> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, List.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> data = (List<Map<String, Object>>) response.getBody();
                DataResult<List<Map<String, Object>>> result = new DataResult<>();
                result.setSuccess(true);
                result.setData(data);
                result.setTotal((long) data.size());
                result.setTimestamp(java.time.LocalDateTime.now());
                return result;
            }
            
            DataResult<List<Map<String, Object>>> emptyResult = new DataResult<>();
            emptyResult.setSuccess(true);
            emptyResult.setData(new ArrayList<>());
            emptyResult.setTotal(0L);
            emptyResult.setTimestamp(java.time.LocalDateTime.now());
            return emptyResult;
        } catch (Exception e) {
            log.error("Failed to query industry data list", e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    private DataResult<Map<String, Object>> queryMarketPrice(DataRequest request) {
        if (!dataConfig.getIndustry().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Industry adapter is disabled");
        }
        
        try {
            String category = (String) request.getParam("category");
            String region = (String) request.getParam("region");
            String dateRange = (String) request.getParam("dateRange");
            
            StringBuilder urlBuilder = new StringBuilder(dataConfig.getIndustry().getApiUrl() + "/market/price?");
            
            if (category != null) {
                urlBuilder.append("category=").append(category).append("&");
            }
            if (region != null) {
                urlBuilder.append("region=").append(region).append("&");
            }
            if (dateRange != null) {
                urlBuilder.append("dateRange=").append(dateRange).append("&");
            }
            
            String url = urlBuilder.toString();
            if (url.endsWith("&")) {
                url = url.substring(0, url.length() - 1);
            }
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return DataResult.success(response.getBody());
            }
            
            return DataResult.error("PRICE_QUERY_FAILED", "Failed to query market price");
        } catch (Exception e) {
            log.error("Failed to query market price", e);
            return DataResult.error("PRICE_QUERY_FAILED", e.getMessage());
        }
    }
    
    private DataResult<Map<String, Object>> queryTrendAnalysis(DataRequest request) {
        if (!dataConfig.getIndustry().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Industry adapter is disabled");
        }
        
        try {
            String category = (String) request.getParam("category");
            String period = (String) request.getParam("period");
            String metrics = (String) request.getParam("metrics");
            
            StringBuilder urlBuilder = new StringBuilder(dataConfig.getIndustry().getApiUrl() + "/trend/analysis?");
            
            if (category != null) {
                urlBuilder.append("category=").append(category).append("&");
            }
            if (period != null) {
                urlBuilder.append("period=").append(period).append("&");
            }
            if (metrics != null) {
                urlBuilder.append("metrics=").append(metrics).append("&");
            }
            
            String url = urlBuilder.toString();
            if (url.endsWith("&")) {
                url = url.substring(0, url.length() - 1);
            }
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return DataResult.success(response.getBody());
            }
            
            return DataResult.error("TREND_QUERY_FAILED", "Failed to query trend analysis");
        } catch (Exception e) {
            log.error("Failed to query trend analysis", e);
            return DataResult.error("TREND_QUERY_FAILED", e.getMessage());
        }
    }
    
    private DataResult<Map<String, Object>> queryDataReport(DataRequest request) {
        if (!dataConfig.getIndustry().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Industry adapter is disabled");
        }
        
        try {
            String reportType = (String) request.getParam("reportType");
            String dateRange = (String) request.getParam("dateRange");
            String format = (String) request.getParam("format");
            
            StringBuilder urlBuilder = new StringBuilder(dataConfig.getIndustry().getApiUrl() + "/report?");
            
            if (reportType != null) {
                urlBuilder.append("type=").append(reportType).append("&");
            }
            if (dateRange != null) {
                urlBuilder.append("dateRange=").append(dateRange).append("&");
            }
            if (format != null) {
                urlBuilder.append("format=").append(format).append("&");
            }
            
            String url = urlBuilder.toString();
            if (url.endsWith("&")) {
                url = url.substring(0, url.length() - 1);
            }
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return DataResult.success(response.getBody());
            }
            
            return DataResult.error("REPORT_QUERY_FAILED", "Failed to query data report");
        } catch (Exception e) {
            log.error("Failed to query data report", e);
            return DataResult.error("REPORT_QUERY_FAILED", e.getMessage());
        }
    }
    
    @Override
    public DataResult<Map<String, Object>> sync(DataRequest request) {
        try {
            log.info("Starting industry data sync...");
            
            String url = dataConfig.getIndustry().getApiUrl() + "/industry/sync";
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.POST, entity, Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("Industry data sync completed successfully");
                return DataResult.success(response.getBody());
            }
            
            return DataResult.error("SYNC_FAILED", "Sync failed with status: " + response.getStatusCode());
        } catch (Exception e) {
            log.error("Failed to sync industry data", e);
            return DataResult.error("SYNC_FAILED", e.getMessage());
        }
    }
    
    @Override
    public DataResult<Void> syncAll() {
        try {
            log.info("Starting full industry data sync...");
            
            DataRequest request = DataRequest.builder()
                .requestId(UUID.randomUUID().toString())
                .timestamp(LocalDateTime.now())
                .build();
            
            DataResult<Map<String, Object>> result = sync(request);
            
            if (result.isSuccess()) {
                log.info("Full industry data sync completed successfully");
                return DataResult.success(null);
            }
            
            return DataResult.error(result.getErrorCode(), result.getMessage());
        } catch (Exception e) {
            log.error("Failed to sync all industry data", e);
            return DataResult.error("SYNC_ALL_FAILED", e.getMessage());
        }
    }
    
    @Override
    public String getAdapterType() {
        return ADAPTER_TYPE;
    }
    
    @Override
    public boolean isAvailable() {
        return available && dataConfig.getIndustry().isEnabled();
    }
    
    @Override
    public Map<String, Object> getHealthStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("adapterType", ADAPTER_TYPE);
        status.put("available", isAvailable());
        status.put("enabled", dataConfig.getIndustry().isEnabled());
        status.put("apiUrl", dataConfig.getIndustry().getApiUrl());
        status.put("lastCheck", LocalDateTime.now());
        return status;
    }
    
    private HttpHeaders createHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-API-KEY", dataConfig.getIndustry().getApiKey());
        headers.set("Content-Type", "application/json");
        return headers;
    }
    
    public void setAvailable(boolean available) {
        this.available = available;
    }
}
