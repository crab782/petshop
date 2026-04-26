package com.petshop.integration.data;

import java.util.List;
import java.util.Map;

public interface DataAdapter<T> {
    
    DataResult<T> query(DataRequest request);
    
    DataResult<T> queryById(String id);
    
    DataResult<List<T>> queryList(DataRequest request);
    
    DataResult<T> sync(DataRequest request);
    
    DataResult<Void> syncAll();
    
    String getAdapterType();
    
    boolean isAvailable();
    
    Map<String, Object> getHealthStatus();
}
