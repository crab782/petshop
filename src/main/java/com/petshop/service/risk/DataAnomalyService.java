package com.petshop.service.risk;

import com.petshop.dto.request.DataExportRequest;
import com.petshop.dto.risk.DataAnomalyDTO;
import com.petshop.dto.risk.DataAnomalyRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.DataAnomaly;

import java.util.List;
import java.util.Map;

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
    
    /**
     * 获取数据异常列表（分页）
     */
    PageResult<DataAnomaly> getList(Integer page, Integer size, String anomalyType, String handleStatus, String riskLevel, String startTime, String endTime);
    
    /**
     * 获取数据异常详情
     */
    DataAnomaly getDetail(Long id);
    
    /**
     * 处理数据异常（简化版）
     */
    void handleAnomaly(Long id, String handleType, String handleRemark);
    
    /**
     * 申请数据导出
     */
    void applyDataExport(DataExportRequest request);
    
    /**
     * 获取数据导出列表
     */
    PageResult<Map<String, Object>> getExportList(Integer page, Integer size, Long applicantId, String approvalStatus, String startTime, String endTime);
    
    /**
     * 审批数据导出
     */
    void approveDataExport(Long exportId, String approvalResult, String approvalRemark);
    
    /**
     * 获取数据合规检查列表
     */
    PageResult<Map<String, Object>> getComplianceList(Integer page, Integer size, String checkType, String complianceStatus, String startTime, String endTime);
    
    /**
     * 执行数据合规检查
     */
    void executeComplianceCheck(String checkType, String checkScope);
    
    /**
     * 批量处理数据异常
     */
    void batchHandleAnomaly(List<Long> ids, String handleType, String handleRemark);
}
