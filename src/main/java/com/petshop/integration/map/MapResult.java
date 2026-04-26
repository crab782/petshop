package com.petshop.integration.map;

import lombok.Data;
import java.util.List;

public class MapResult {
    
    @Data
    public static class GeocodingResult {
        private boolean success;
        private String address;
        private double longitude;
        private double latitude;
        private String province;
        private String city;
        private String district;
        private String street;
        private String streetNumber;
        private String errorMessage;
        
        public GeocodingResult() {}
        
        public static GeocodingResult success(String address, double longitude, double latitude) {
            GeocodingResult result = new GeocodingResult();
            result.setSuccess(true);
            result.setAddress(address);
            result.setLongitude(longitude);
            result.setLatitude(latitude);
            return result;
        }
        
        public static GeocodingResult failure(String errorMessage) {
            GeocodingResult result = new GeocodingResult();
            result.setSuccess(false);
            result.setErrorMessage(errorMessage);
            return result;
        }
    }
    
    @Data
    public static class ReverseGeocodingResult {
        private boolean success;
        private double longitude;
        private double latitude;
        private String formattedAddress;
        private String province;
        private String city;
        private String district;
        private String township;
        private String street;
        private String streetNumber;
        private String errorMessage;
        
        public ReverseGeocodingResult() {}
        
        public static ReverseGeocodingResult success(double longitude, double latitude, String formattedAddress) {
            ReverseGeocodingResult result = new ReverseGeocodingResult();
            result.setSuccess(true);
            result.setLongitude(longitude);
            result.setLatitude(latitude);
            result.setFormattedAddress(formattedAddress);
            return result;
        }
        
        public static ReverseGeocodingResult failure(String errorMessage) {
            ReverseGeocodingResult result = new ReverseGeocodingResult();
            result.setSuccess(false);
            result.setErrorMessage(errorMessage);
            return result;
        }
    }
    
    @Data
    public static class RouteResult {
        private boolean success;
        private double distance;
        private double duration;
        private String strategy;
        private List<RouteStep> steps;
        private String polyline;
        private String errorMessage;
        
        public RouteResult() {}
        
        public static RouteResult success(double distance, double duration, List<RouteStep> steps) {
            RouteResult result = new RouteResult();
            result.setSuccess(true);
            result.setDistance(distance);
            result.setDuration(duration);
            result.setSteps(steps);
            return result;
        }
        
        public static RouteResult failure(String errorMessage) {
            RouteResult result = new RouteResult();
            result.setSuccess(false);
            result.setErrorMessage(errorMessage);
            return result;
        }
    }
    
    @Data
    public static class RouteStep {
        private String instruction;
        private String road;
        private double distance;
        private double duration;
        private String polyline;
        private String action;
        
        public RouteStep() {}
    }
    
    @Data
    public static class PlaceResult {
        private String id;
        private String name;
        private String address;
        private double longitude;
        private double latitude;
        private double distance;
        private String type;
        private String typeCode;
        private String tel;
        private String rating;
        private String cost;
        
        public PlaceResult() {}
    }
}
