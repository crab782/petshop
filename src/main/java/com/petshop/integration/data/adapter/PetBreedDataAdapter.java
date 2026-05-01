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
public class PetBreedDataAdapter implements DataAdapter<Map<String, Object>> {
    
    private static final String ADAPTER_TYPE = "BREED";
    
    private final DataConfig dataConfig;
    
    private final RestTemplate restTemplate = new RestTemplate();
    
    private boolean available = true;
    
    @Override
    public DataResult<Map<String, Object>> query(DataRequest request) {
        try {
            String operation = request.getOperation();
            
            switch (operation != null ? operation : "QUERY") {
                case "SEARCH":
                    return searchBreeds(request);
                case "FILTER":
                    return DataResult.error("INVALID_OPERATION", "Use queryList for FILTER operation");
                case "DETAIL":
                    return queryById((String) request.getParam("id"));
                default:
                    return DataResult.error("INVALID_OPERATION", "Use queryList for list operations");
            }
        } catch (Exception e) {
            log.error("Query failed for PetBreedDataAdapter", e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    @Override
    @Cacheable(value = "breedCache", key = "#id")
    public DataResult<Map<String, Object>> queryById(String id) {
        if (!dataConfig.getBreed().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Breed adapter is disabled");
        }
        
        try {
            String url = dataConfig.getBreed().getApiUrl() + "/breeds/" + id;
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return DataResult.success(response.getBody());
            }
            
            return DataResult.error("NOT_FOUND", "Breed not found with id: " + id);
        } catch (Exception e) {
            log.error("Failed to query breed by id: {}", id, e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    @Override
    public DataResult<List<Map<String, Object>>> queryList(DataRequest request) {
        if (!dataConfig.getBreed().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Breed adapter is disabled");
        }
        
        try {
            String url = dataConfig.getBreed().getApiUrl() + "/breeds";
            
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
                List<Map<String, Object>> breeds = (List<Map<String, Object>>) response.getBody();
                DataResult<List<Map<String, Object>>> result = new DataResult<>();
                result.setSuccess(true);
                result.setData(breeds);
                result.setTotal((long) breeds.size());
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
            log.error("Failed to query breed list", e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    private DataResult<Map<String, Object>> searchBreeds(DataRequest request) {
        if (!dataConfig.getBreed().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Breed adapter is disabled");
        }
        
        try {
            String keyword = (String) request.getParam("keyword");
            String url = dataConfig.getBreed().getApiUrl() + "/breeds/search?q=" + keyword;
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<List> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, List.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<Map<String, Object>> breeds = response.getBody();
                if (!breeds.isEmpty()) {
                    return DataResult.success(breeds.get(0));
                }
            }
            
            return DataResult.error("NOT_FOUND", "Breed not found with keyword: " + keyword);
        } catch (Exception e) {
            log.error("Failed to search breeds", e);
            return DataResult.error("SEARCH_FAILED", e.getMessage());
        }
    }
    
    @SuppressWarnings("unchecked")
    private DataResult<List<Map<String, Object>>> filterBreeds(DataRequest request) {
        if (!dataConfig.getBreed().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Breed adapter is disabled");
        }
        
        try {
            StringBuilder urlBuilder = new StringBuilder(dataConfig.getBreed().getApiUrl() + "/breeds?");
            
            String animalType = (String) request.getParam("animalType");
            if (animalType != null) {
                urlBuilder.append("type=").append(animalType).append("&");
            }
            
            String size = (String) request.getParam("size");
            if (size != null) {
                urlBuilder.append("size=").append(size).append("&");
            }
            
            String temperament = (String) request.getParam("temperament");
            if (temperament != null) {
                urlBuilder.append("temperament=").append(temperament).append("&");
            }
            
            String url = urlBuilder.toString();
            if (url.endsWith("&")) {
                url = url.substring(0, url.length() - 1);
            }
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<List> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, List.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> breeds = (List<Map<String, Object>>) response.getBody();
                DataResult<List<Map<String, Object>>> result = new DataResult<>();
                result.setSuccess(true);
                result.setData(breeds);
                result.setTotal((long) breeds.size());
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
            log.error("Failed to filter breeds", e);
            return DataResult.error("FILTER_FAILED", e.getMessage());
        }
    }
    
    @Override
    public DataResult<Map<String, Object>> sync(DataRequest request) {
        try {
            log.info("Starting breed data sync...");
            
            String url = dataConfig.getBreed().getApiUrl() + "/breeds/sync";
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.POST, entity, Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("Breed data sync completed successfully");
                return DataResult.success(response.getBody());
            }
            
            return DataResult.error("SYNC_FAILED", "Sync failed with status: " + response.getStatusCode());
        } catch (Exception e) {
            log.error("Failed to sync breed data", e);
            return DataResult.error("SYNC_FAILED", e.getMessage());
        }
    }
    
    @Override
    public DataResult<Void> syncAll() {
        try {
            log.info("Starting full breed data sync...");
            
            DataRequest request = DataRequest.builder()
                .requestId(UUID.randomUUID().toString())
                .timestamp(LocalDateTime.now())
                .build();
            
            DataResult<Map<String, Object>> result = sync(request);
            
            if (result.isSuccess()) {
                log.info("Full breed data sync completed successfully");
                return DataResult.success(null);
            }
            
            return DataResult.error(result.getErrorCode(), result.getMessage());
        } catch (Exception e) {
            log.error("Failed to sync all breed data", e);
            return DataResult.error("SYNC_ALL_FAILED", e.getMessage());
        }
    }
    
    @Override
    public String getAdapterType() {
        return ADAPTER_TYPE;
    }
    
    @Override
    public boolean isAvailable() {
        return available && dataConfig.getBreed().isEnabled();
    }
    
    @Override
    public Map<String, Object> getHealthStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("adapterType", ADAPTER_TYPE);
        status.put("available", isAvailable());
        status.put("enabled", dataConfig.getBreed().isEnabled());
        status.put("apiUrl", dataConfig.getBreed().getApiUrl());
        status.put("lastCheck", LocalDateTime.now());
        return status;
    }
    
    private HttpHeaders createHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-API-KEY", dataConfig.getBreed().getApiKey());
        headers.set("Content-Type", "application/json");
        return headers;
    }
    
    public void setAvailable(boolean available) {
        this.available = available;
    }
}
