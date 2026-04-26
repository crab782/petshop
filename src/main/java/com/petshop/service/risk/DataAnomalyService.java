package com.petshop.service.risk;

import com.petshop.dto.risk.DataAnomalyDTO;
import com.petshop.dto.risk.DataAnomalyRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.DataAnomaly;

import java.util.List;

/**
 * 数据异常服务接口
 */
public interface DataAnomalyService {
    
    /**
     * 创建数据异常记录
     */
    void createAnomaly(DataAnomaly anomaly);
    
    /**
     * 分页查询数据异常
     */
    PageResult<DataAnomaly> getPage(DataAnomalyRequest request);
    
    /**
     * 根据 ID 查询数据异常
     */
    DataAnomaly getById(Long id);
    
    /**
     * 处理数据异常
     */
    void handleAnomaly(Long id, String handleStatus, String handleDescription, Long handlerId);
    
    /**
     * 忽略数据异常
     */
    void ignoreAnomaly(Long id, Long handlerId);
    
    /**
     * 获取待处理异常列表
     */
    List<DataAnomaly> getPendingAnomalies(Integer limit);
    
    /**
     * 统计异常数量
     */
    Long countAnomalies(String anomalyType, String handleStatus);
}
