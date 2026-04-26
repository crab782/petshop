package com.petshop.integration.map;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
public class BaiduMapAdapter implements MapAdapter {
    
    private final MapConfig mapConfig;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    
    @Autowired
    public BaiduMapAdapter(MapConfig mapConfig) {
        this.mapConfig = mapConfig;
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }
    
    @Override
    public MapResult.GeocodingResult geocoding(String address) {
        try {
            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/geocoding/v3/")
                .queryParam("ak", mapConfig.getBaidu().getAk())
                .queryParam("address", address)
                .queryParam("output", "json")
                .queryParam("ret_coordtype", "gcj02ll")
                .build()
                .toUriString();
            
            log.debug("百度地图地理编码请求: {}", url);
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            
            JsonNode root = objectMapper.readTree(response.getBody());
            int status = root.path("status").asInt();
            
            if (status != 0) {
                String message = root.path("message").asText();
                log.error("百度地图地理编码失败: {}", message);
                return MapResult.GeocodingResult.failure("百度地图API错误: " + message);
            }
            
            JsonNode result = root.path("result");
            JsonNode location = result.path("location");
            
            MapResult.GeocodingResult geocodingResult = new MapResult.GeocodingResult();
            geocodingResult.setSuccess(true);
            geocodingResult.setAddress(address);
            geocodingResult.setLongitude(location.path("lng").asDouble());
            geocodingResult.setLatitude(location.path("lat").asDouble());
            
            JsonNode level = result.path("level");
            if (level != null) {
                geocodingResult.setProvince(result.path("province").asText());
                geocodingResult.setCity(result.path("city").asText());
                geocodingResult.setDistrict(result.path("district").asText());
                geocodingResult.setStreet(result.path("street").asText());
                geocodingResult.setStreetNumber(result.path("street_number").asText());
            }
            
            return geocodingResult;
        } catch (Exception e) {
            log.error("百度地图地理编码异常", e);
            return MapResult.GeocodingResult.failure("地理编码异常: " + e.getMessage());
        }
    }
    
    @Override
    public MapResult.ReverseGeocodingResult reverseGeocoding(double longitude, double latitude) {
        try {
            String location = latitude + "," + longitude;
            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/reverse_geocoding/v3/")
                .queryParam("ak", mapConfig.getBaidu().getAk())
                .queryParam("location", location)
                .queryParam("output", "json")
                .queryParam("coordtype", "gcj02ll")
                .queryParam("extensions_poi", "1")
                .build()
                .toUriString();
            
            log.debug("百度地图逆地理编码请求: {}", url);
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            
            JsonNode root = objectMapper.readTree(response.getBody());
            int status = root.path("status").asInt();
            
            if (status != 0) {
                String message = root.path("message").asText();
                log.error("百度地图逆地理编码失败: {}", message);
                return MapResult.ReverseGeocodingResult.failure("百度地图API错误: " + message);
            }
            
            JsonNode result = root.path("result");
            JsonNode addressComponent = result.path("addressComponent");
            
            MapResult.ReverseGeocodingResult reverseResult = new MapResult.ReverseGeocodingResult();
            reverseResult.setSuccess(true);
            reverseResult.setLongitude(longitude);
            reverseResult.setLatitude(latitude);
            reverseResult.setFormattedAddress(result.path("formatted_address").asText());
            reverseResult.setProvince(addressComponent.path("province").asText());
            reverseResult.setCity(addressComponent.path("city").asText());
            reverseResult.setDistrict(addressComponent.path("district").asText());
            reverseResult.setTownship(addressComponent.path("town").asText());
            reverseResult.setStreet(addressComponent.path("street").asText());
            reverseResult.setStreetNumber(addressComponent.path("street_number").asText());
            
            return reverseResult;
        } catch (Exception e) {
            log.error("百度地图逆地理编码异常", e);
            return MapResult.ReverseGeocodingResult.failure("逆地理编码异常: " + e.getMessage());
        }
    }
    
    @Override
    public MapResult.RouteResult routePlanning(MapRequest.RouteRequest request) {
        try {
            String origin = request.getOriginLatitude() + "," + request.getOriginLongitude();
            String destination = request.getDestinationLatitude() + "," + request.getDestinationLongitude();
            
            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/direction/v2/driving")
                .queryParam("ak", mapConfig.getBaidu().getAk())
                .queryParam("origin", origin)
                .queryParam("destination", destination)
                .queryParam("output", "json")
                .queryParam("coord_type", "gcj02")
                .build()
                .toUriString();
            
            log.debug("百度地图路线规划请求: {}", url);
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            
            JsonNode root = objectMapper.readTree(response.getBody());
            int status = root.path("status").asInt();
            
            if (status != 0) {
                String message = root.path("message").asText();
                log.error("百度地图路线规划失败: {}", message);
                return MapResult.RouteResult.failure("百度地图API错误: " + message);
            }
            
            JsonNode result = root.path("result");
            JsonNode routes = result.path("routes");
            
            if (routes.isArray() && routes.size() > 0) {
                JsonNode route = routes.get(0);
                
                MapResult.RouteResult routeResult = new MapResult.RouteResult();
                routeResult.setSuccess(true);
                routeResult.setDistance(route.path("distance").asDouble());
                routeResult.setDuration(route.path("duration").asDouble() * 1000);
                
                List<MapResult.RouteStep> steps = new ArrayList<>();
                JsonNode stepsNode = route.path("steps");
                
                if (stepsNode.isArray()) {
                    for (JsonNode stepNode : stepsNode) {
                        MapResult.RouteStep step = new MapResult.RouteStep();
                        step.setInstruction(stepNode.path("instruction").asText());
                        step.setRoad(stepNode.path("road").asText());
                        step.setDistance(stepNode.path("distance").asDouble());
                        step.setDuration(stepNode.path("duration").asDouble() * 1000);
                        step.setPolyline(stepNode.path("path").asText());
                        steps.add(step);
                    }
                }
                
                routeResult.setSteps(steps);
                return routeResult;
            }
            
            return MapResult.RouteResult.failure("未找到可用路线");
        } catch (Exception e) {
            log.error("百度地图路线规划异常", e);
            return MapResult.RouteResult.failure("路线规划异常: " + e.getMessage());
        }
    }
    
    @Override
    public List<MapResult.PlaceResult> placeSearch(MapRequest.PlaceSearchRequest request) {
        try {
            UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/place/v2/search")
                .queryParam("ak", mapConfig.getBaidu().getAk())
                .queryParam("query", request.getKeywords())
                .queryParam("output", "json")
                .queryParam("page_size", request.getPageSize())
                .queryParam("page_num", request.getPageNum() - 1)
                .queryParam("coord_type", 2);
            
            if (request.getTypes() != null) {
                builder.queryParam("tag", request.getTypes());
            }
            
            if (request.getLongitude() != null && request.getLatitude() != null) {
                String location = request.getLatitude() + "," + request.getLongitude();
                builder.queryParam("location", location);
                if (request.getRadius() != null) {
                    builder.queryParam("radius", request.getRadius());
                }
            }
            
            String url = builder.build().toUriString();
            log.debug("百度地图地点搜索请求: {}", url);
            
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            
            JsonNode root = objectMapper.readTree(response.getBody());
            int status = root.path("status").asInt();
            
            if (status != 0) {
                String message = root.path("message").asText();
                log.error("百度地图地点搜索失败: {}", message);
                return List.of();
            }
            
            List<MapResult.PlaceResult> results = new ArrayList<>();
            JsonNode resultsNode = root.path("results");
            
            if (resultsNode.isArray()) {
                for (JsonNode poi : resultsNode) {
                    MapResult.PlaceResult place = new MapResult.PlaceResult();
                    place.setId(poi.path("uid").asText());
                    place.setName(poi.path("name").asText());
                    place.setAddress(poi.path("address").asText());
                    place.setTel(poi.path("telephone").asText());
                    
                    JsonNode location = poi.path("location");
                    if (!location.isMissingNode()) {
                        place.setLongitude(location.path("lng").asDouble());
                        place.setLatitude(location.path("lat").asDouble());
                    }
                    
                    if (poi.has("detail_info")) {
                        JsonNode detailInfo = poi.path("detail_info");
                        place.setDistance(detailInfo.path("distance").asDouble());
                        place.setType(detailInfo.path("type").asText());
                        place.setRating(detailInfo.path("overall_rating").asText());
                        place.setCost(detailInfo.path("price").asText());
                    }
                    
                    results.add(place);
                }
            }
            
            return results;
        } catch (Exception e) {
            log.error("百度地图地点搜索异常", e);
            return List.of();
        }
    }
    
    @Override
    public String getNavigationUrl(double originLng, double originLat, 
                                   double destLng, double destLat, String mode) {
        String navigationMode = "driving";
        if ("walking".equalsIgnoreCase(mode)) {
            navigationMode = "walking";
        } else if ("transit".equalsIgnoreCase(mode)) {
            navigationMode = "transit";
        }
        
        return String.format("baidumap://map/direction?origin=%f,%f&destination=%f,%f&mode=%s&coord_type=gcj02&src=petshop",
            originLat, originLng, destLat, destLng, navigationMode);
    }
    
    @Override
    public String getProviderName() {
        return "BaiduMap";
    }
    
    @Override
    public boolean isAvailable() {
        return mapConfig.getBaidu() != null 
            && mapConfig.getBaidu().isEnabled() 
            && mapConfig.getBaidu().getAk() != null 
            && !mapConfig.getBaidu().getAk().isEmpty();
    }
}
