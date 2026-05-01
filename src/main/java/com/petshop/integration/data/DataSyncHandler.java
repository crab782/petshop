package com.petshop.integration.data;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSyncHandler {
    
    private final DataService dataService;
    
    private final DataConfig dataConfig;
    
    private final Map<String, LocalDateTime> lastSyncTimes = new ConcurrentHashMap<>();
    
    private final Map<String, String> dataVersions = new ConcurrentHashMap<>();
    
    @Scheduled(cron = "${integration.data.sync.cron:0 0 2 * * ?}")
    public void scheduledSync() {
        if (!dataConfig.getSync().isEnabled()) {
            log.debug("Data sync is disabled");
            return;
        }
        
        log.info("Starting scheduled data sync...");
        
        try {
            syncAllAdapters();
            log.info("Scheduled data sync completed successfully");
        } catch (Exception e) {
            log.error("Scheduled data sync failed", e);
        }
    }
    
    @Transactional
    public void syncAllAdapters() {
        DataRequest request = DataRequest.builder()
                .requestId(java.util.UUID.randomUUID().toString())
                .timestamp(LocalDateTime.now())
                .forceSync(false)
                .build();
        
        dataService.syncAll().join();
        
        updateSyncTimestamp("ALL");
    }
    
    @Transactional
    public DataResult<?> syncAdapter(String adapterType, boolean forceSync) {
        DataRequest request = DataRequest.builder()
                .requestId(java.util.UUID.randomUUID().toString())
                .adapterType(adapterType)
                .timestamp(LocalDateTime.now())
                .forceSync(forceSync)
                .build();
        
        DataResult<?> result = dataService.syncData(adapterType, request).join();
        
        if (result.isSuccess()) {
            updateSyncTimestamp(adapterType);
        }
        
        return result;
    }
    
    public void incrementalSync(String adapterType, LocalDateTime lastSyncTime) {
        if (!dataConfig.getSync().isIncremental()) {
            log.info("Incremental sync is disabled, performing full sync");
            syncAdapter(adapterType, false);
            return;
        }
        
        log.info("Starting incremental sync for adapter: {} since {}", adapterType, lastSyncTime);
        
        DataRequest request = DataRequest.builder()
                .requestId(java.util.UUID.randomUUID().toString())
                .adapterType(adapterType)
                .timestamp(LocalDateTime.now())
                .forceSync(false)
                .build();
        
        request.addParam("lastSyncTime", lastSyncTime);
        
        dataService.syncData(adapterType, request).join();
        
        updateSyncTimestamp(adapterType);
    }
    
    public LocalDateTime getLastSyncTime(String adapterType) {
        return lastSyncTimes.get(adapterType);
    }
    
    public String getDataVersion(String adapterType) {
        return dataVersions.get(adapterType);
    }
    
    public void updateDataVersion(String adapterType, String version) {
        dataVersions.put(adapterType, version);
        log.info("Updated data version for {}: {}", adapterType, version);
    }
    
    private void updateSyncTimestamp(String adapterType) {
        LocalDateTime now = LocalDateTime.now();
        lastSyncTimes.put(adapterType, now);
        log.info("Updated sync timestamp for {}: {}", adapterType, now);
    }
    
    public boolean checkDataConsistency(String adapterType, Map<String, Object> expectedData) {
        DataResult<?> result = dataService.queryById(adapterType, 
            (String) expectedData.get("id"));
        
        if (!result.isSuccess()) {
            log.warn("Data consistency check failed for {}: {}", adapterType, result.getMessage());
            return false;
        }
        
        return true;
    }
    
    public void validateDataIntegrity(String adapterType) {
        log.info("Validating data integrity for adapter: {}", adapterType);
        
        DataRequest request = DataRequest.builder()
                .requestId(java.util.UUID.randomUUID().toString())
                .adapterType(adapterType)
                .operation("VALIDATE")
                .timestamp(LocalDateTime.now())
                .build();
        
        DataResult<?> result = dataService.query(adapterType, request);
        
        if (!result.isSuccess()) {
            log.error("Data integrity validation failed for adapter: {}", adapterType);
            throw new RuntimeException("Data integrity validation failed: " + result.getMessage());
        }
        
        log.info("Data integrity validation passed for adapter: {}", adapterType);
    }
    
    public Map<String, Object> getSyncStatus() {
        Map<String, Object> status = new java.util.HashMap<>();
        
        lastSyncTimes.forEach((type, time) -> {
            Map<String, Object> adapterStatus = new java.util.HashMap<>();
            adapterStatus.put("lastSyncTime", time);
            adapterStatus.put("version", dataVersions.get(type));
            status.put(type, adapterStatus);
        });
        
        return status;
    }
    
    public boolean isAdapterAvailable(String adapterType) {
        if (adapterType == null || adapterType.isEmpty()) {
            return false;
        }
        
        try {
            DataRequest request = DataRequest.builder()
                    .requestId(java.util.UUID.randomUUID().toString())
                    .adapterType(adapterType)
                    .operation("PING")
                    .timestamp(LocalDateTime.now())
                    .build();
            
            DataResult<?> result = dataService.query(adapterType, request);
            return result.isSuccess();
        } catch (Exception e) {
            log.warn("Adapter {} is not available: {}", adapterType, e.getMessage());
            return false;
        }
    }
}
