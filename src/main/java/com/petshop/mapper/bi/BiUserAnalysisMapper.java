package com.petshop.mapper.bi;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface BiUserAnalysisMapper {
    
    Map<String, Object> getUserBehaviorAnalysis(@Param("startDate") String startDate, 
                                                 @Param("endDate") String endDate, 
                                                 @Param("dimension") String dimension);
    
    Map<String, Object> getUserPathAnalysis(@Param("userId") Long userId);
    
    Map<String, Object> getUserRetentionAnalysis(@Param("startDate") String startDate, 
                                                  @Param("endDate") String endDate);
    
    Map<String, Object> getUserConversionFunnel(@Param("startDate") String startDate, 
                                                 @Param("endDate") String endDate);
    
    Map<String, Object> getUserProfile(@Param("userId") Long userId);
    
    List<Map<String, Object>> getUserLoginStats(@Param("startDate") String startDate, 
                                                 @Param("endDate") String endDate);
    
    List<Map<String, Object>> getUserActivityStats(@Param("startDate") String startDate, 
                                                    @Param("endDate") String endDate);
}
