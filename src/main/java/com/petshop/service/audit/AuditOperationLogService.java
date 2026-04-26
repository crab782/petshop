package com.petshop.service.audit;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditOperationLog;

import java.util.List;

/**
 * 操作日志服务接口
 */
public interface AuditOperationLogService extends IService<AuditOperationLog> {

    /**
     * 分页查询操作日志
     */
    List<AuditOperationLogDTO> pageQuery(AuditOperationLogQuery query);

    /**
     * 查询总数
     */
    Long countQuery(AuditOperationLogQuery query);

    /**
     * 获取统计信息
     */
    AuditOperationLogStatsDTO getStats(AuditOperationLogQuery query);

    /**
     * 导出操作日志
     */
    List<AuditOperationLogDTO> exportList(AuditOperationLogQuery query);

    /**
     * 记录操作日志
     */
    void logOperation(AuditOperationLog log);
}
