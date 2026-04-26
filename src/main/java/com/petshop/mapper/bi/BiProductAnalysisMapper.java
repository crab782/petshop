package com.petshop.mapper.bi;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface BiProductAnalysisMapper {
    
    List<Map<String, Object>> getSalesTrendAnalysis(@Param("productId") Long productId, 
                                                     @Param("startDate") String startDate, 
                                                     @Param("endDate") String endDate, 
                                                     @Param("period") String period);
    
    Map<String, Object> getInventoryTurnoverAnalysis(@Param("startDate") String startDate, 
                                                      @Param("endDate") String endDate);
    
    Map<String, Object> getProfitAnalysis(@Param("productId") Long productId, 
                                           @Param("startDate") String startDate, 
                                           @Param("endDate") String endDate);
    
    List<Map<String, Object>> getAbcClassification(@Param("category") String category);
    
    List<Map<String, Object>> getHotSellingProducts(@Param("limit") Integer limit);
    
    List<Map<String, Object>> getSlowMovingProducts(@Param("limit") Integer limit);
}
