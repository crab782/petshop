package com.petshop.integration.map;

import java.util.List;

public interface MapAdapter {
    
    MapResult.GeocodingResult geocoding(String address);
    
    MapResult.ReverseGeocodingResult reverseGeocoding(double longitude, double latitude);
    
    MapResult.RouteResult routePlanning(MapRequest.RouteRequest request);
    
    List<MapResult.PlaceResult> placeSearch(MapRequest.PlaceSearchRequest request);
    
    String getNavigationUrl(double originLng, double originLat, double destLng, double destLat, String mode);
    
    String getProviderName();
    
    boolean isAvailable();
}
