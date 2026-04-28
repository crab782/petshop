package com.petshop.integration.data.config;

import com.petshop.integration.data.DataConfig;
import com.petshop.integration.data.DataService;
import com.petshop.integration.data.DataSyncHandler;
import com.petshop.integration.data.adapter.PetBreedDataAdapter;
import com.petshop.integration.data.adapter.MedicalDataAdapter;
import com.petshop.integration.data.adapter.IndustryDataAdapter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.time.LocalDateTime;

@Slf4j
@Configuration
@EnableScheduling
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "integration.data.sync", name = "enabled", havingValue = "true", matchIfMissing = true)
public class DataSyncConfig {
    
    private final DataService dataService;
    
    private final PetBreedDataAdapter petBreedDataAdapter;
    
    private final MedicalDataAdapter medicalDataAdapter;
    
    private final IndustryDataAdapter industryDataAdapter;
    
    private final DataSyncHandler dataSyncHandler;
    
    @PostConstruct
    public void init() {
        log.info("Initializing data adapters...");
        
        dataService.registerAdapter(petBreedDataAdapter);
        dataService.registerAdapter(medicalDataAdapter);
        dataService.registerAdapter(industryDataAdapter);
        
        log.info("Data adapters initialized successfully");
    }
    
    @Scheduled(cron = "${integration.data.breed.sync.cron:0 0 2 * * ?}")
    public void syncBreedData() {
        if (!dataSyncHandler.isAdapterAvailable("BREED")) {
            log.debug("Breed adapter is not available, skipping sync");
            return;
        }
        
        log.info("Starting scheduled breed data sync at {}", LocalDateTime.now());
        
        try {
            LocalDateTime lastSync = dataSyncHandler.getLastSyncTime("BREED");
            if (lastSync != null) {
                dataSyncHandler.incrementalSync("BREED", lastSync);
            } else {
                dataSyncHandler.syncAdapter("BREED", false);
            }
            
            log.info("Breed data sync completed successfully");
        } catch (Exception e) {
            log.error("Breed data sync failed", e);
        }
    }
    
    @Scheduled(cron = "${integration.data.medical.sync.cron:0 0 3 * * ?}")
    public void syncMedicalData() {
        if (!dataSyncHandler.isAdapterAvailable("MEDICAL")) {
            log.debug("Medical adapter is not available, skipping sync");
            return;
        }
        
        log.info("Starting scheduled medical data sync at {}", LocalDateTime.now());
        
        try {
            LocalDateTime lastSync = dataSyncHandler.getLastSyncTime("MEDICAL");
            if (lastSync != null) {
                dataSyncHandler.incrementalSync("MEDICAL", lastSync);
            } else {
                dataSyncHandler.syncAdapter("MEDICAL", false);
            }
            
            log.info("Medical data sync completed successfully");
        } catch (Exception e) {
            log.error("Medical data sync failed", e);
        }
    }
    
    @Scheduled(cron = "${integration.data.industry.sync.cron:0 0 4 * * ?}")
    public void syncIndustryData() {
        if (!dataSyncHandler.isAdapterAvailable("INDUSTRY")) {
            log.debug("Industry adapter is not available, skipping sync");
            return;
        }
        
        log.info("Starting scheduled industry data sync at {}", LocalDateTime.now());
        
        try {
            LocalDateTime lastSync = dataSyncHandler.getLastSyncTime("INDUSTRY");
            if (lastSync != null) {
                dataSyncHandler.incrementalSync("INDUSTRY", lastSync);
            } else {
                dataSyncHandler.syncAdapter("INDUSTRY", false);
            }
            
            log.info("Industry data sync completed successfully");
        } catch (Exception e) {
            log.error("Industry data sync failed", e);
        }
    }
    
    @Scheduled(cron = "${integration.data.cache.cleanup.cron:0 0 5 * * ?}")
    public void cleanupCache() {
        log.info("Starting cache cleanup at {}", LocalDateTime.now());
        
        try {
            dataService.clearCache();
            log.info("Cache cleanup completed successfully");
        } catch (Exception e) {
            log.error("Cache cleanup failed", e);
        }
    }
    
    @Scheduled(cron = "${integration.data.health.check.cron:0 */30 * * * ?}")
    public void healthCheck() {
        log.debug("Performing health check for data adapters");
        
        try {
            petBreedDataAdapter.setAvailable(checkAdapterHealth(petBreedDataAdapter));
            medicalDataAdapter.setAvailable(checkAdapterHealth(medicalDataAdapter));
            industryDataAdapter.setAvailable(checkAdapterHealth(industryDataAdapter));
            
            log.debug("Health check completed");
        } catch (Exception e) {
            log.error("Health check failed", e);
        }
    }
    
    private boolean checkAdapterHealth(com.petshop.integration.data.DataAdapter<?> adapter) {
        try {
            return adapter.isAvailable();
        } catch (Exception e) {
            log.warn("Health check failed for adapter: {}", adapter.getAdapterType(), e);
            return false;
        }
    }
}
