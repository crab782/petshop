package com.petshop.service.bi;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiAlertRuleDTO;
import com.petshop.entity.bi.BiAlertLog;
import com.petshop.entity.bi.BiAlertRule;

import java.util.List;

public interface BiAlertService {

    /**
     * 获取告警规则列表
     */
    Page<BiAlertRule> getAlertRules(Page<BiAlertRule> page, String alertLevel, Boolean isEnabled);

    /**
     * 创建告警规则
     */
    BiAlertRule createAlertRule(BiAlertRuleDTO ruleDTO);

    /**
     * 更新告警规则
     */
    BiAlertRule updateAlertRule(Long id, BiAlertRuleDTO ruleDTO);

    /**
     * 删除告警规则
     */
    void deleteAlertRule(Long id);

    /**
     * 测试告警规则
     */
    void testAlertRule(Long id);

    /**
     * 获取告警日志列表
     */
    List<BiAlertLog> getAlertLogs(String startDate, String endDate, String alertLevel, Boolean isHandled);

    /**
     * 分页获取告警日志
     */
    Page<BiAlertLog> getAlertLogsPage(Page<BiAlertLog> page, String startDate, String endDate, 
                                       String alertLevel, Boolean isHandled);

    /**
     * 处理告警
     */
    void handleAlert(Long alertLogId, Long handledBy, String remark);

    /**
     * 发送告警通知
     */
    void sendAlertNotification(BiAlertLog alertLog);

    /**
     * 触发告警
     */
    void triggerAlert(Long ruleId, String alertContent, String alertData);

    /**
     * 检查告警规则
     */
    void checkAlertRules();
}
