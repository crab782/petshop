package com.petshop.integration.map;

import lombok.Data;
import java.util.List;

public class MapRequest {
    
    @Data
    public static class RouteRequest {
        private double originLongitude;
        private double originLatitude;
        private double destinationLongitude;
        private double destinationLatitude;
        private String strategy;
        private String mode;
        
        public RouteRequest() {}
        
        public RouteRequest(double originLongitude, double originLatitude, 
                          double destinationLongitude, double destinationLatitude) {
            this.originLongitude = originLongitude;
            this.originLatitude = originLatitude;
            this.destinationLongitude = destinationLongitude;
            this.destinationLatitude = destinationLatitude;
        }
    }
    
    @Data
    public static class PlaceSearchRequest {
        private String keywords;
        private String types;
        private Double longitude;
        private Double latitude;
        private Integer radius;
        private Integer pageSize = 20;
        private Integer pageNum = 1;
        
        public PlaceSearchRequest() {}
        
        public PlaceSearchRequest(String keywords) {
            this.keywords = keywords;
        }
    }
}
