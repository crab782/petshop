package com.petshop.service.audit;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditApiLog;

import java.util.List;

/**
 * API 审计日志服务接口
 */
public interface AuditApiLogService extends IService<AuditApiLog> {

    /**
     * 分页查询 API 日志
     */
    List<AuditApiLogDTO> pageQuery(AuditApiLogQuery query);

    /**
     * 查询总数
     */
    Long countQuery(AuditApiLogQuery query);

    /**
     * 获取统计信息
     */
    AuditApiStatsDTO getStats(AuditApiLogQuery query);

    /**
     * 导出 API 日志
     */
    List<AuditApiLogDTO> exportList(AuditApiLogQuery query);

    /**
     * 记录 API 日志
     */
    void logApi(AuditApiLog log);

    /**
     * 检查限流
     */
    boolean checkRateLimit(String key, int limit, int window);
}
