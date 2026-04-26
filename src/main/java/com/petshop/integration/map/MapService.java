package com.petshop.integration.map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class MapService {
    
    private final MapConfig mapConfig;
    private final Map<String, MapAdapter> adapterMap;
    
    @Autowired
    public MapService(MapConfig mapConfig, List<MapAdapter> adapters) {
        this.mapConfig = mapConfig;
        this.adapterMap = new HashMap<>();
        
        for (MapAdapter adapter : adapters) {
            adapterMap.put(adapter.getProviderName().toLowerCase(), adapter);
            log.info("注册地图适配器: {}", adapter.getProviderName());
        }
    }
    
    private MapAdapter getAdapter() {
        return getAdapter(mapConfig.getDefaultProvider());
    }
    
    private MapAdapter getAdapter(String provider) {
        MapAdapter adapter = adapterMap.get(provider.toLowerCase());
        if (adapter == null) {
            throw new RuntimeException("未找到地图适配器: " + provider);
        }
        if (!adapter.isAvailable()) {
            throw new RuntimeException("地图适配器不可用: " + provider);
        }
        return adapter;
    }
    
    @Cacheable(value = "mapGeocoding", key = "#address", unless = "#result == null || !#result.success")
    public MapResult.GeocodingResult geocoding(String address) {
        try {
            return getAdapter().geocoding(address);
        } catch (Exception e) {
            log.error("地理编码失败: {}", address, e);
            return MapResult.GeocodingResult.failure("地理编码失败: " + e.getMessage());
        }
    }
    
    @Cacheable(value = "mapReverseGeocoding", key = "#longitude + ',' + #latitude", unless = "#result == null || !#result.success")
    public MapResult.ReverseGeocodingResult reverseGeocoding(double longitude, double latitude) {
        try {
            return getAdapter().reverseGeocoding(longitude, latitude);
        } catch (Exception e) {
            log.error("逆地理编码失败: {},{}", longitude, latitude, e);
            return MapResult.ReverseGeocodingResult.failure("逆地理编码失败: " + e.getMessage());
        }
    }
    
    public MapResult.RouteResult routePlanning(MapRequest.RouteRequest request) {
        try {
            return getAdapter().routePlanning(request);
        } catch (Exception e) {
            log.error("路线规划失败", e);
            return MapResult.RouteResult.failure("路线规划失败: " + e.getMessage());
        }
    }
    
    public List<MapResult.PlaceResult> placeSearch(MapRequest.PlaceSearchRequest request) {
        try {
            return getAdapter().placeSearch(request);
        } catch (Exception e) {
            log.error("地点搜索失败: {}", request.getKeywords(), e);
            return List.of();
        }
    }
    
    public String getNavigationUrl(double originLng, double originLat, 
                                   double destLng, double destLat, String mode) {
        try {
            return getAdapter().getNavigationUrl(originLng, originLat, destLng, destLat, mode);
        } catch (Exception e) {
            log.error("获取导航URL失败", e);
            return "";
        }
    }
    
    @CacheEvict(value = {"mapGeocoding", "mapReverseGeocoding"}, allEntries = true)
    public void clearCache() {
        log.info("清除地图缓存");
    }
    
    public Map<String, Object> getProviderStatus() {
        Map<String, Object> status = new HashMap<>();
        adapterMap.forEach((name, adapter) -> {
            Map<String, Object> providerStatus = new HashMap<>();
            providerStatus.put("available", adapter.isAvailable());
            providerStatus.put("name", adapter.getProviderName());
            status.put(name, providerStatus);
        });
        return status;
    }
}
