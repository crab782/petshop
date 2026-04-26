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
public class AmapAdapter implements MapAdapter {
    
    private final MapConfig mapConfig;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    
    @Autowired
    public AmapAdapter(MapConfig mapConfig) {
        this.mapConfig = mapConfig;
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }
    
    @Override
    public MapResult.GeocodingResult geocoding(String address) {
        try {
            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/geocode/geo")
                .queryParam("key", mapConfig.getAmap().getKey())
                .queryParam("address", address)
                .queryParam("output", "JSON")
                .build()
                .toUriString();
            
            log.debug("高德地图地理编码请求: {}", url);
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            
            JsonNode root = objectMapper.readTree(response.getBody());
            String status = root.path("status").asText();
            
            if (!"1".equals(status)) {
                String info = root.path("info").asText();
                log.error("高德地图地理编码失败: {}", info);
                return MapResult.GeocodingResult.failure("高德地图API错误: " + info);
            }
            
            JsonNode geocodes = root.path("geocodes");
            if (geocodes.isArray() && geocodes.size() > 0) {
                JsonNode geocode = geocodes.get(0);
                String location = geocode.path("location").asText();
                String[] coords = location.split(",");
                
                MapResult.GeocodingResult result = new MapResult.GeocodingResult();
                result.setSuccess(true);
                result.setAddress(address);
                result.setLongitude(Double.parseDouble(coords[0]));
                result.setLatitude(Double.parseDouble(coords[1]));
                result.setProvince(geocode.path("province").asText());
                result.setCity(geocode.path("city").asText());
                result.setDistrict(geocode.path("district").asText());
                result.setStreet(geocode.path("street").asText());
                result.setStreetNumber(geocode.path("number").asText());
                
                return result;
            }
            
            return MapResult.GeocodingResult.failure("未找到地址对应的坐标");
        } catch (Exception e) {
            log.error("高德地图地理编码异常", e);
            return MapResult.GeocodingResult.failure("地理编码异常: " + e.getMessage());
        }
    }
    
    @Override
    public MapResult.ReverseGeocodingResult reverseGeocoding(double longitude, double latitude) {
        try {
            String location = longitude + "," + latitude;
            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/geocode/regeo")
                .queryParam("key", mapConfig.getAmap().getKey())
                .queryParam("location", location)
                .queryParam("output", "JSON")
                .queryParam("radius", "1000")
                .queryParam("extensions", "all")
                .build()
                .toUriString();
            
            log.debug("高德地图逆地理编码请求: {}", url);
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            
            JsonNode root = objectMapper.readTree(response.getBody());
            String status = root.path("status").asText();
            
            if (!"1".equals(status)) {
                String info = root.path("info").asText();
                log.error("高德地图逆地理编码失败: {}", info);
                return MapResult.ReverseGeocodingResult.failure("高德地图API错误: " + info);
            }
            
            JsonNode regeocode = root.path("regeocode");
            JsonNode addressComponent = regeocode.path("addressComponent");
            
            MapResult.ReverseGeocodingResult result = new MapResult.ReverseGeocodingResult();
            result.setSuccess(true);
            result.setLongitude(longitude);
            result.setLatitude(latitude);
            result.setFormattedAddress(regeocode.path("formatted_address").asText());
            result.setProvince(addressComponent.path("province").asText());
            result.setCity(addressComponent.path("city").asText());
            result.setDistrict(addressComponent.path("district").asText());
            result.setTownship(addressComponent.path("township").asText());
            result.setStreet(addressComponent.path("streetNumber").path("street").asText());
            result.setStreetNumber(addressComponent.path("streetNumber").path("number").asText());
            
            return result;
        } catch (Exception e) {
            log.error("高德地图逆地理编码异常", e);
            return MapResult.ReverseGeocodingResult.failure("逆地理编码异常: " + e.getMessage());
        }
    }
    
    @Override
    public MapResult.RouteResult routePlanning(MapRequest.RouteRequest request) {
        try {
            String origin = request.getOriginLongitude() + "," + request.getOriginLatitude();
            String destination = request.getDestinationLongitude() + "," + request.getDestinationLatitude();
            
            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/direction/driving")
                .queryParam("key", mapConfig.getAmap().getKey())
                .queryParam("origin", origin)
                .queryParam("destination", destination)
                .queryParam("strategy", request.getStrategy() != null ? request.getStrategy() : "0")
                .queryParam("output", "JSON")
                .queryParam("extensions", "all")
                .build()
                .toUriString();
            
            log.debug("高德地图路线规划请求: {}", url);
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            
            JsonNode root = objectMapper.readTree(response.getBody());
            String status = root.path("status").asText();
            
            if (!"1".equals(status)) {
                String info = root.path("info").asText();
                log.error("高德地图路线规划失败: {}", info);
                return MapResult.RouteResult.failure("高德地图API错误: " + info);
            }
            
            JsonNode route = root.path("route");
            JsonNode paths = route.path("paths");
            
            if (paths.isArray() && paths.size() > 0) {
                JsonNode path = paths.get(0);
                
                MapResult.RouteResult result = new MapResult.RouteResult();
                result.setSuccess(true);
                result.setDistance(path.path("distance").asDouble());
                result.setDuration(path.path("duration").asDouble());
                result.setStrategy(path.path("strategy").asText());
                
                List<MapResult.RouteStep> steps = new ArrayList<>();
                JsonNode stepsNode = path.path("steps");
                
                if (stepsNode.isArray()) {
                    for (JsonNode stepNode : stepsNode) {
                        MapResult.RouteStep step = new MapResult.RouteStep();
                        step.setInstruction(stepNode.path("instruction").asText());
                        step.setRoad(stepNode.path("road").asText());
                        step.setDistance(stepNode.path("distance").asDouble());
                        step.setDuration(stepNode.path("duration").asDouble());
                        step.setPolyline(stepNode.path("polyline").asText());
                        step.setAction(stepNode.path("action").asText());
                        steps.add(step);
                    }
                }
                
                result.setSteps(steps);
                return result;
            }
            
            return MapResult.RouteResult.failure("未找到可用路线");
        } catch (Exception e) {
            log.error("高德地图路线规划异常", e);
            return MapResult.RouteResult.failure("路线规划异常: " + e.getMessage());
        }
    }
    
    @Override
    public List<MapResult.PlaceResult> placeSearch(MapRequest.PlaceSearchRequest request) {
        try {
            UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/place/text")
                .queryParam("key", mapConfig.getAmap().getKey())
                .queryParam("keywords", request.getKeywords())
                .queryParam("output", "JSON")
                .queryParam("offset", request.getPageSize())
                .queryParam("page", request.getPageNum())
                .queryParam("extensions", "all");
            
            if (request.getTypes() != null) {
                builder.queryParam("types", request.getTypes());
            }
            
            if (request.getLongitude() != null && request.getLatitude() != null) {
                String location = request.getLongitude() + "," + request.getLatitude();
                builder.queryParam("location", location);
                if (request.getRadius() != null) {
                    builder.queryParam("radius", request.getRadius());
                }
            }
            
            String url = builder.build().toUriString();
            log.debug("高德地图地点搜索请求: {}", url);
            
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            
            JsonNode root = objectMapper.readTree(response.getBody());
            String status = root.path("status").asText();
            
            if (!"1".equals(status)) {
                String info = root.path("info").asText();
                log.error("高德地图地点搜索失败: {}", info);
                return List.of();
            }
            
            List<MapResult.PlaceResult> results = new ArrayList<>();
            JsonNode pois = root.path("pois");
            
            if (pois.isArray()) {
                for (JsonNode poi : pois) {
                    MapResult.PlaceResult place = new MapResult.PlaceResult();
                    place.setId(poi.path("id").asText());
                    place.setName(poi.path("name").asText());
                    place.setAddress(poi.path("address").asText());
                    place.setType(poi.path("type").asText());
                    place.setTypeCode(poi.path("typecode").asText());
                    place.setTel(poi.path("tel").asText());
                    place.setRating(poi.path("biz_ext").path("rating").asText());
                    place.setCost(poi.path("biz_ext").path("cost").asText());
                    
                    String location = poi.path("location").asText();
                    if (!location.isEmpty()) {
                        String[] coords = location.split(",");
                        place.setLongitude(Double.parseDouble(coords[0]));
                        place.setLatitude(Double.parseDouble(coords[1]));
                    }
                    
                    results.add(place);
                }
            }
            
            return results;
        } catch (Exception e) {
            log.error("高德地图地点搜索异常", e);
            return List.of();
        }
    }
    
    @Override
    public String getNavigationUrl(double originLng, double originLat, 
                                   double destLng, double destLat, String mode) {
        String navigationMode = "0";
        if ("walking".equalsIgnoreCase(mode)) {
            navigationMode = "1";
        } else if ("transit".equalsIgnoreCase(mode)) {
            navigationMode = "2";
        }
        
        return String.format("androidamap://route?sourceApplication=petshop&slat=%f&slon=%f&sname=起点&dlat=%f&dlon=%f&dname=终点&dev=0&t=%s",
            originLat, originLng, destLat, destLng, navigationMode);
    }
    
    @Override
    public String getProviderName() {
        return "AMap";
    }
    
    @Override
    public boolean isAvailable() {
        return mapConfig.getAmap() != null 
            && mapConfig.getAmap().isEnabled() 
            && mapConfig.getAmap().getKey() != null 
            && !mapConfig.getAmap().getKey().isEmpty();
    }
}
