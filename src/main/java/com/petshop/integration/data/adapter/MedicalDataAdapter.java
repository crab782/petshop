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
public class MedicalDataAdapter implements DataAdapter<Map<String, Object>> {
    
    private static final String ADAPTER_TYPE = "MEDICAL";
    
    private final DataConfig dataConfig;
    
    private final RestTemplate restTemplate = new RestTemplate();
    
    private boolean available = true;
    
    @Override
    public DataResult<Map<String, Object>> query(DataRequest request) {
        try {
            String operation = request.getOperation();
            
            switch (operation != null ? operation : "QUERY") {
                case "VACCINE":
                    return queryVaccines(request);
                case "DISEASE":
                    return queryDiseases(request);
                case "DRUG":
                    return queryDrugs(request);
                case "ADVICE":
                    return getMedicalAdvice(request);
                default:
                    return queryList(request);
            }
        } catch (Exception e) {
            log.error("Query failed for MedicalDataAdapter", e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    @Override
    @Cacheable(value = "medicalCache", key = "#id")
    public DataResult<Map<String, Object>> queryById(String id) {
        if (!dataConfig.getMedical().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Medical adapter is disabled");
        }
        
        try {
            String url = dataConfig.getMedical().getApiUrl() + "/medical/" + id;
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return DataResult.success(response.getBody());
            }
            
            return DataResult.error("NOT_FOUND", "Medical data not found with id: " + id);
        } catch (Exception e) {
            log.error("Failed to query medical data by id: {}", id, e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    @Override
    public DataResult<List<Map<String, Object>>> queryList(DataRequest request) {
        if (!dataConfig.getMedical().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Medical adapter is disabled");
        }
        
        try {
            String url = dataConfig.getMedical().getApiUrl() + "/medical";
            
            if (request.getPageNum() != null && request.getPageSize() != null) {
                url += "?page=" + request.getPageNum() + "&limit=" + request.getPageSize();
            }
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<List> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, List.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<Map<String, Object>> data = response.getBody();
                return DataResult.success(data, (long) data.size());
            }
            
            return DataResult.success(new ArrayList<>(), 0L);
        } catch (Exception e) {
            log.error("Failed to query medical data list", e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    @SuppressWarnings("unchecked")
    private DataResult<Map<String, Object>> queryVaccines(DataRequest request) {
        if (!dataConfig.getMedical().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Medical adapter is disabled");
        }
        
        try {
            String petType = (String) request.getParam("petType");
            String age = (String) request.getParam("age");
            
            StringBuilder urlBuilder = new StringBuilder(dataConfig.getMedical().getApiUrl() + "/vaccines?");
            
            if (petType != null) {
                urlBuilder.append("petType=").append(petType).append("&");
            }
            if (age != null) {
                urlBuilder.append("age=").append(age).append("&");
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
                List<Map<String, Object>> vaccines = response.getBody();
                Map<String, Object> result = new HashMap<>();
                result.put("data", vaccines);
                result.put("total", vaccines.size());
                return DataResult.success(result);
            }
            
            Map<String, Object> emptyResult = new HashMap<>();
            emptyResult.put("data", new ArrayList<>());
            emptyResult.put("total", 0);
            return DataResult.success(emptyResult);
        } catch (Exception e) {
            log.error("Failed to query vaccines", e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    @SuppressWarnings("unchecked")
    private DataResult<Map<String, Object>> queryDiseases(DataRequest request) {
        if (!dataConfig.getMedical().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Medical adapter is disabled");
        }
        
        try {
            String keyword = (String) request.getParam("keyword");
            String petType = (String) request.getParam("petType");
            
            StringBuilder urlBuilder = new StringBuilder(dataConfig.getMedical().getApiUrl() + "/diseases?");
            
            if (keyword != null) {
                urlBuilder.append("keyword=").append(keyword).append("&");
            }
            if (petType != null) {
                urlBuilder.append("petType=").append(petType).append("&");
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
                List<Map<String, Object>> diseases = response.getBody();
                Map<String, Object> result = new HashMap<>();
                result.put("data", diseases);
                result.put("total", diseases.size());
                return DataResult.success(result);
            }
            
            Map<String, Object> emptyResult = new HashMap<>();
            emptyResult.put("data", new ArrayList<>());
            emptyResult.put("total", 0);
            return DataResult.success(emptyResult);
        } catch (Exception e) {
            log.error("Failed to query diseases", e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    @SuppressWarnings("unchecked")
    private DataResult<Map<String, Object>> queryDrugs(DataRequest request) {
        if (!dataConfig.getMedical().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Medical adapter is disabled");
        }
        
        try {
            String keyword = (String) request.getParam("keyword");
            String category = (String) request.getParam("category");
            
            StringBuilder urlBuilder = new StringBuilder(dataConfig.getMedical().getApiUrl() + "/drugs?");
            
            if (keyword != null) {
                urlBuilder.append("keyword=").append(keyword).append("&");
            }
            if (category != null) {
                urlBuilder.append("category=").append(category).append("&");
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
                List<Map<String, Object>> drugs = response.getBody();
                Map<String, Object> result = new HashMap<>();
                result.put("data", drugs);
                result.put("total", drugs.size());
                return DataResult.success(result);
            }
            
            Map<String, Object> emptyResult = new HashMap<>();
            emptyResult.put("data", new ArrayList<>());
            emptyResult.put("total", 0);
            return DataResult.success(emptyResult);
        } catch (Exception e) {
            log.error("Failed to query drugs", e);
            return DataResult.error("QUERY_FAILED", e.getMessage());
        }
    }
    
    private DataResult<Map<String, Object>> getMedicalAdvice(DataRequest request) {
        if (!dataConfig.getMedical().isEnabled()) {
            return DataResult.error("ADAPTER_DISABLED", "Medical adapter is disabled");
        }
        
        try {
            String symptoms = (String) request.getParam("symptoms");
            String petType = (String) request.getParam("petType");
            String petAge = (String) request.getParam("petAge");
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("symptoms", symptoms);
            requestBody.put("petType", petType);
            requestBody.put("petAge", petAge);
            
            String url = dataConfig.getMedical().getApiUrl() + "/advice";
            
            HttpHeaders headers = createHeaders();
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.POST, entity, Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return DataResult.success(response.getBody());
            }
            
            return DataResult.error("ADVICE_FAILED", "Failed to get medical advice");
        } catch (Exception e) {
            log.error("Failed to get medical advice", e);
            return DataResult.error("ADVICE_FAILED", e.getMessage());
        }
    }
    
    @Override
    public DataResult<Map<String, Object>> sync(DataRequest request) {
        try {
            log.info("Starting medical data sync...");
            
            String url = dataConfig.getMedical().getApiUrl() + "/medical/sync";
            
            HttpHeaders headers = createHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            ResponseEntity<Map> response = restTemplate.exchange(
                url, HttpMethod.POST, entity, Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("Medical data sync completed successfully");
                return DataResult.success(response.getBody());
            }
            
            return DataResult.error("SYNC_FAILED", "Sync failed with status: " + response.getStatusCode());
        } catch (Exception e) {
            log.error("Failed to sync medical data", e);
            return DataResult.error("SYNC_FAILED", e.getMessage());
        }
    }
    
    @Override
    public DataResult<Void> syncAll() {
        try {
            log.info("Starting full medical data sync...");
            
            DataRequest request = DataRequest.builder()
                .requestId(UUID.randomUUID().toString())
                .timestamp(LocalDateTime.now())
                .build();
            
            DataResult<Map<String, Object>> result = sync(request);
            
            if (result.isSuccess()) {
                log.info("Full medical data sync completed successfully");
                return DataResult.success(null);
            }
            
            return DataResult.error(result.getErrorCode(), result.getMessage());
        } catch (Exception e) {
            log.error("Failed to sync all medical data", e);
            return DataResult.error("SYNC_ALL_FAILED", e.getMessage());
        }
    }
    
    @Override
    public String getAdapterType() {
        return ADAPTER_TYPE;
    }
    
    @Override
    public boolean isAvailable() {
        return available && dataConfig.getMedical().isEnabled();
    }
    
    @Override
    public Map<String, Object> getHealthStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("adapterType", ADAPTER_TYPE);
        status.put("available", isAvailable());
        status.put("enabled", dataConfig.getMedical().isEnabled());
        status.put("apiUrl", dataConfig.getMedical().getApiUrl());
        status.put("lastCheck", LocalDateTime.now());
        return status;
    }
    
    private HttpHeaders createHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-API-KEY", dataConfig.getMedical().getApiKey());
        headers.set("Content-Type", "application/json");
        return headers;
    }
    
    public void setAvailable(boolean available) {
        this.available = available;
    }
}
