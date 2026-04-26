package com.petshop.controller;

import com.petshop.dto.response.ApiResponse;
import com.petshop.integration.map.MapRequest;
import com.petshop.integration.map.MapResult;
import com.petshop.integration.map.MapService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/map")
@Tag(name = "地图服务", description = "地图相关接口")
public class MapController {
    
    @Autowired
    private MapService mapService;
    
    @GetMapping("/geocoding")
    @Operation(summary = "地理编码", description = "将地址转换为经纬度坐标")
    public ApiResponse<MapResult.GeocodingResult> geocoding(@RequestParam String address) {
        MapResult.GeocodingResult result = mapService.geocoding(address);
        return ApiResponse.success(result);
    }
    
    @GetMapping("/reverse-geocoding")
    @Operation(summary = "逆地理编码", description = "将经纬度坐标转换为地址")
    public ApiResponse<MapResult.ReverseGeocodingResult> reverseGeocoding(
            @RequestParam Double longitude,
            @RequestParam Double latitude) {
        MapResult.ReverseGeocodingResult result = mapService.reverseGeocoding(longitude, latitude);
        return ApiResponse.success(result);
    }
    
    @PostMapping("/route")
    @Operation(summary = "路线规划", description = "规划两点之间的路线")
    public ApiResponse<MapResult.RouteResult> planRoute(@RequestBody MapRequest.RouteRequest request) {
        MapResult.RouteResult result = mapService.routePlanning(request);
        return ApiResponse.success(result);
    }
    
    @GetMapping("/places")
    @Operation(summary = "地点搜索", description = "搜索附近的地点")
    public ApiResponse<List<MapResult.PlaceResult>> searchPlaces(
            @RequestParam String keywords,
            @RequestParam(required = false) String types,
            @RequestParam(required = false) Double longitude,
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Integer radius,
            @RequestParam(defaultValue = "20") Integer pageSize,
            @RequestParam(defaultValue = "1") Integer pageNum) {
        
        MapRequest.PlaceSearchRequest request = new MapRequest.PlaceSearchRequest();
        request.setKeywords(keywords);
        request.setTypes(types);
        request.setLongitude(longitude);
        request.setLatitude(latitude);
        request.setRadius(radius);
        request.setPageSize(pageSize);
        request.setPageNum(pageNum);
        
        List<MapResult.PlaceResult> results = mapService.placeSearch(request);
        return ApiResponse.success(results);
    }
    
    @GetMapping("/navigation-url")
    @Operation(summary = "获取导航URL", description = "生成导航链接")
    public ApiResponse<String> getNavigationUrl(
            @RequestParam Double originLng,
            @RequestParam Double originLat,
            @RequestParam Double destLng,
            @RequestParam Double destLat,
            @RequestParam(defaultValue = "driving") String mode) {
        
        String url = mapService.getNavigationUrl(originLng, originLat, destLng, destLat, mode);
        return ApiResponse.success(url);
    }
    
    @GetMapping("/provider-status")
    @Operation(summary = "获取地图服务商状态", description = "查看各地图服务商的可用状态")
    public ApiResponse<Map<String, Object>> getProviderStatus() {
        Map<String, Object> status = mapService.getProviderStatus();
        return ApiResponse.success(status);
    }
    
    @DeleteMapping("/cache")
    @Operation(summary = "清除地图缓存", description = "清除地图相关的缓存数据")
    public ApiResponse<Void> clearCache() {
        mapService.clearCache();
        return ApiResponse.success(null);
    }
}
