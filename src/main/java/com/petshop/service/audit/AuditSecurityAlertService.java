package com.petshop.service.audit;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditSecurityAlert;

import java.util.List;

/**
 * 安全告警服务接口
 */
public interface AuditSecurityAlertService extends IService<AuditSecurityAlert> {

    /**
     * 分页查询安全告警
     */
    List<AuditSecurityAlertDTO> pageQuery(AuditAlertQuery query);

    /**
     * 查询总数
     */
    Long countQuery(AuditAlertQuery query);

    /**
     * 获取统计信息
     */
    AuditAlertStatsDTO getStats(AuditAlertQuery query);

    /**
     * 创建安全告警
     */
    void createAlert(AuditSecurityAlert alert);

    /**
     * 处理安全告警
     */
    void handleAlert(Long id, Integer handlerId, String handlerName, String handleResult);

    /**
     * 忽略安全告警
     */
    void ignoreAlert(Long id);

    /**
     * 发送告警通知
     */
    void sendNotification(AuditSecurityAlert alert);
}
