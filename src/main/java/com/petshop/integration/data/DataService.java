package com.petshop.integration.data;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.scheduling.annotation.Async;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class DataService {
    
    private final Map<String, DataAdapter<?>> adapters = new ConcurrentHashMap<>();
    
    private final DataConfig dataConfig;
    
    private final DataSyncHandler dataSyncHandler;
    
    public void registerAdapter(DataAdapter<?> adapter) {
        adapters.put(adapter.getAdapterType(), adapter);
        log.info("Registered data adapter: {}", adapter.getAdapterType());
    }
    
    public void unregisterAdapter(String adapterType) {
        adapters.remove(adapterType);
        log.info("Unregistered data adapter: {}", adapterType);
    }
    
    @SuppressWarnings("unchecked")
    public <T> DataResult<T> query(String adapterType, DataRequest request) {
        DataAdapter<T> adapter = (DataAdapter<T>) adapters.get(adapterType);
        if (adapter == null) {
            return DataResult.error("ADAPTER_NOT_FOUND", "Adapter not found: " + adapterType);
        }
        
        if (!adapter.isAvailable()) {
            return DataResult.error("ADAPTER_UNAVAILABLE", "Adapter is not available: " + adapterType);
        }
        
        try {
            request.setAdapterType(adapterType);
            request.setTimestamp(java.time.LocalDateTime.now());
            
            if (dataConfig.getCache().isEnabled()) {
                return queryWithCache(adapter, request);
            } else {
                return adapter.query(request);
            }
        } catch (Exception e) {
            log.error("Query failed for adapter: {}", adapterType, e);
            return DataResult.error("QUERY_FAILED", "Query failed: " + e.getMessage());
        }
    }
    
    @Cacheable(value = "dataCache", key = "#adapterType + '_' + #request.requestId", unless = "#result == null || !#result.success")
    private <T> DataResult<T> queryWithCache(DataAdapter<T> adapter, DataRequest request) {
        return adapter.query(request);
    }
    
    @CacheEvict(value = "dataCache", allEntries = true)
    public void clearCache() {
        log.info("Cleared all data cache");
    }
    
    public <T> DataResult<T> queryById(String adapterType, String id) {
        DataRequest request = DataRequest.builder()
                .requestId(java.util.UUID.randomUUID().toString())
                .build();
        
        DataAdapter<T> adapter = (DataAdapter<T>) adapters.get(adapterType);
        if (adapter == null) {
            return DataResult.error("ADAPTER_NOT_FOUND", "Adapter not found: " + adapterType);
        }
        
        return adapter.queryById(id);
    }
    
    @SuppressWarnings("unchecked")
    public <T> DataResult<List<T>> queryList(String adapterType, DataRequest request) {
        DataAdapter<T> adapter = (DataAdapter<T>) adapters.get(adapterType);
        if (adapter == null) {
            return DataResult.error("ADAPTER_NOT_FOUND", "Adapter not found: " + adapterType);
        }
        
        return adapter.queryList(request);
    }
    
    @Async
    public CompletableFuture<DataResult<?>> syncData(String adapterType, DataRequest request) {
        DataAdapter<?> adapter = adapters.get(adapterType);
        if (adapter == null) {
            return CompletableFuture.completedFuture(
                DataResult.error("ADAPTER_NOT_FOUND", "Adapter not found: " + adapterType)
            );
        }
        
        return CompletableFuture.supplyAsync(() -> {
            try {
                return adapter.sync(request);
            } catch (Exception e) {
                log.error("Sync failed for adapter: {}", adapterType, e);
                return DataResult.error("SYNC_FAILED", "Sync failed: " + e.getMessage());
            }
        });
    }
    
    @Async
    public CompletableFuture<Void> syncAll() {
        return CompletableFuture.runAsync(() -> {
            adapters.values().forEach(adapter -> {
                try {
                    adapter.syncAll();
                    log.info("Synced all data for adapter: {}", adapter.getAdapterType());
                } catch (Exception e) {
                    log.error("Sync all failed for adapter: {}", adapter.getAdapterType(), e);
                }
            });
        });
    }
    
    public Map<String, Object> getHealthStatus() {
        Map<String, Object> status = new java.util.HashMap<>();
        adapters.forEach((type, adapter) -> {
            status.put(type, adapter.getHealthStatus());
        });
        return status;
    }
    
    public boolean isAdapterAvailable(String adapterType) {
        DataAdapter<?> adapter = adapters.get(adapterType);
        return adapter != null && adapter.isAvailable();
    }
    
    public DataAdapter<?> getAdapter(String adapterType) {
        return adapters.get(adapterType);
    }
}
