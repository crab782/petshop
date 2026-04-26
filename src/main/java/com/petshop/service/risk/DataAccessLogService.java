package com.petshop.service.risk;

import com.petshop.dto.risk.DataAccessLogDTO;
import com.petshop.dto.risk.DataAccessLogRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.DataAccessLog;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 数据访问日志服务接口
 */
public interface DataAccessLogService {
    
    /**
     * 创建访问日志
     */
    void createAccessLog(DataAccessLog log);
    
    /**
     * 分页查询访问日志
     */
    PageResult<DataAccessLog> getPage(DataAccessLogRequest request);
    
    /**
     * 根据 ID 查询访问日志
     */
    DataAccessLog getById(Long id);
    
    /**
     * 标记为合规
     */
    void markAsCompliant(Long id, Long operatorId);
    
    /**
     * 标记为不合规
     */
    void markAsNonCompliant(Long id, String reason, Long operatorId);
    
    /**
     * 统计访问次数
     */
    Long countAccess(Long userId, String dataType, LocalDateTime startTime, LocalDateTime endTime);
    
    /**
     * 获取异常访问列表
     */
    List<DataAccessLog> getAbnormalAccessList(Integer limit);
}
