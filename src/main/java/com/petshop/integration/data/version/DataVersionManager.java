package com.petshop.integration.data.version;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
public class DataVersionManager {
    
    private final Map<String, DataVersion> versions = new ConcurrentHashMap<>();
    
    public void updateVersion(String adapterType, String version) {
        DataVersion dataVersion = new DataVersion(version, LocalDateTime.now());
        versions.put(adapterType, dataVersion);
        
        log.info("Updated version for {}: {}", adapterType, version);
    }
    
    public String getVersion(String adapterType) {
        DataVersion dataVersion = versions.get(adapterType);
        return dataVersion != null ? dataVersion.getVersion() : null;
    }
    
    public LocalDateTime getUpdateTime(String adapterType) {
        DataVersion dataVersion = versions.get(adapterType);
        return dataVersion != null ? dataVersion.getUpdateTime() : null;
    }
    
    public boolean isVersionOutdated(String adapterType, String currentVersion) {
        String storedVersion = getVersion(adapterType);
        
        if (storedVersion == null) {
            return true;
        }
        
        return !storedVersion.equals(currentVersion);
    }
    
    public boolean needsSync(String adapterType, long syncIntervalHours) {
        LocalDateTime lastUpdate = getUpdateTime(adapterType);
        
        if (lastUpdate == null) {
            return true;
        }
        
        LocalDateTime threshold = LocalDateTime.now().minusHours(syncIntervalHours);
        return lastUpdate.isBefore(threshold);
    }
    
    public Map<String, Object> getVersionInfo(String adapterType) {
        Map<String, Object> info = new java.util.HashMap<>();
        
        DataVersion dataVersion = versions.get(adapterType);
        if (dataVersion != null) {
            info.put("version", dataVersion.getVersion());
            info.put("updateTime", dataVersion.getUpdateTime());
            info.put("adapterType", adapterType);
        }
        
        return info;
    }
    
    public Map<String, Map<String, Object>> getAllVersions() {
        Map<String, Map<String, Object>> allVersions = new java.util.HashMap<>();
        
        versions.forEach((type, version) -> {
            allVersions.put(type, getVersionInfo(type));
        });
        
        return allVersions;
    }
    
    public void removeVersion(String adapterType) {
        versions.remove(adapterType);
        log.info("Removed version for adapter: {}", adapterType);
    }
    
    public void clearVersions() {
        versions.clear();
        log.info("Cleared all version information");
    }
    
    private static class DataVersion {
        private final String version;
        private final LocalDateTime updateTime;
        
        public DataVersion(String version, LocalDateTime updateTime) {
            this.version = version;
            this.updateTime = updateTime;
        }
        
        public String getVersion() {
            return version;
        }
        
        public LocalDateTime getUpdateTime() {
            return updateTime;
        }
    }
}
