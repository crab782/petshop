package com.petshop.service.audit;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditLoginLog;

import java.util.List;

/**
 * 登录日志服务接口
 */
public interface AuditLoginLogService extends IService<AuditLoginLog> {

    /**
     * 分页查询登录日志
     */
    List<AuditLoginLogDTO> pageQuery(AuditLoginLogQuery query);

    /**
     * 查询总数
     */
    Long countQuery(AuditLoginLogQuery query);

    /**
     * 获取统计信息
     */
    AuditLoginStatsDTO getStats(AuditLoginLogQuery query);

    /**
     * 导出登录日志
     */
    List<AuditLoginLogDTO> exportList(AuditLoginLogQuery query);

    /**
     * 记录登录日志
     */
    void logLogin(AuditLoginLog log);

    /**
     * 检测异地登录
     */
    boolean detectAbnormalLocation(Integer userId, String currentIp);
}
