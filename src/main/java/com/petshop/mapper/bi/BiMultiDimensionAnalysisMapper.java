package com.petshop.mapper.bi;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface BiMultiDimensionAnalysisMapper {
    
    List<Map<String, Object>> analyzeByTimeDimension(@Param("dimension") String dimension, 
                                                      @Param("startDate") String startDate, 
                                                      @Param("endDate") String endDate, 
                                                      @Param("metrics") List<String> metrics);
    
    List<Map<String, Object>> analyzeByRegionDimension(@Param("regionLevel") String regionLevel, 
                                                        @Param("metrics") List<String> metrics);
    
    List<Map<String, Object>> analyzeByCategoryDimension(@Param("categoryType") String categoryType, 
                                                          @Param("metrics") List<String> metrics);
    
    List<Map<String, Object>> analyzeByUserDimension(@Param("userType") String userType, 
                                                      @Param("metrics") List<String> metrics);
    
    List<Map<String, Object>> customDimensionAnalysis(@Param("dimensions") List<String> dimensions, 
                                                       @Param("metrics") List<String> metrics, 
                                                       @Param("filters") Map<String, Object> filters);
    
    List<Map<String, Object>> drillDown(@Param("dimension") String dimension, 
                                         @Param("value") String value, 
                                         @Param("metrics") List<String> metrics);
}
