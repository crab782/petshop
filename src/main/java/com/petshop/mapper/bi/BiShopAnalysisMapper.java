package com.petshop.mapper.bi;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface BiShopAnalysisMapper {
    
    Map<String, Object> getShopActivityAnalysis(@Param("startDate") String startDate, 
                                                 @Param("endDate") String endDate);
    
    List<Map<String, Object>> getSalesRanking(@Param("startDate") String startDate, 
                                               @Param("endDate") String endDate, 
                                               @Param("limit") Integer limit);
    
    Map<String, Object> getServiceQualityAnalysis(@Param("merchantId") Long merchantId);
    
    Map<String, Object> getShopHealthScore(@Param("merchantId") Long merchantId);
    
    List<Map<String, Object>> compareShops(@Param("merchantIds") List<Long> merchantIds, 
                                            @Param("metric") String metric);
}
