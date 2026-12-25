package com.petshop.service.bi.impl;

import com.petshop.service.bi.BiAlertService;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.bi.BiAlertRuleDTO;
import com.petshop.entity.bi.BiAlertLog;
import com.petshop.entity.bi.BiAlertRule;
import com.petshop.mapper.bi.BiAlertRuleMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiAlertServiceImpl extends ServiceImpl<BiAlertRuleMapper, BiAlertRule> implements BiAlertService {

    @Override
    public Page<BiAlertRule> getAlertRules(Page<BiAlertRule> page, String alertLevel, Boolean isEnabled) {
        log.info("查询告警规则列表：alertLevel={}, isEnabled={}", alertLevel, isEnabled);
        return new Page<>();
    }

    @Override
    public BiAlertRule createAlertRule(BiAlertRuleDTO ruleDTO) {
        log.info("创建告警规则：{}", ruleDTO);
        return new BiAlertRule();
    }

    @Override
    public BiAlertRule updateAlertRule(Long id, BiAlertRuleDTO ruleDTO) {
        log.info("更新告警规则：id={}, {}", id, ruleDTO);
        return null;
    }

    @Override
    public void deleteAlertRule(Long id) {
        log.info("删除告警规则：id={}", id);
        removeById(id);
    }

    @Override
    public void testAlertRule(Long id) {
        log.info("测试告警规则：id={}", id);
    }

    @Override
    public List<BiAlertLog> getAlertLogs(String startDate, String endDate, String alertLevel, Boolean isHandled) {
        log.info("查询告警日志：startDate={}, endDate={}, alertLevel={}, isHandled={}", startDate, endDate, alertLevel, isHandled);
        return List.of();
    }

    @Override
    public Page<BiAlertLog> getAlertLogsPage(Page<BiAlertLog> page, String startDate, String endDate, String alertLevel, Boolean isHandled) {
        log.info("分页查询告警日志");
        return new Page<>();
    }

    @Override
    public void handleAlert(Long alertLogId, Long handledBy, String remark) {
        log.info("处理告警：alertLogId={}, handledBy={}, remark={}", alertLogId, handledBy, remark);
    }

    @Override
    public void sendAlertNotification(BiAlertLog alertLog) {
        log.info("发送告警通知：alertLogId={}", alertLog.getId());
    }

    @Override
    public void triggerAlert(Long ruleId, String alertContent, String alertData) {
        log.info("触发告警：ruleId={}", ruleId);
    }

    @Override
    public void checkAlertRules() {
        log.info("检查告警规则");
    }
}
