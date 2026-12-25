package com.petshop.bi.service.impl;

import com.petshop.bi.service.BiPushService;

import com.petshop.bi.broker.BiMessageBroker;
import com.petshop.bi.entity.BiAlert;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class BiPushServiceImpl implements BiPushService {

    @Autowired
    private BiMessageBroker biMessageBroker;

    @Override
    @Async
    public void pushMetrics(Map<String, Object> metrics) {
        try {
            log.debug("推送核心指标数据：{}", metrics.keySet());
            biMessageBroker.broadcast("/topic/metrics", metrics);
        } catch (Exception e) {
            log.error("推送核心指标失败", e);
        }
    }

    @Override
    @Async
    public void pushAlert(BiAlert alert) {
        try {
            log.info("推送警报信息：{}, 级别：{}", alert.getTitle(), alert.getAlertLevel());
            
            String destination = switch (alert.getAlertLevel()) {
                case "CRITICAL" -> "/topic/alerts/critical";
                case "WARNING" -> "/topic/alerts/warning";
                case "INFO" -> "/topic/alerts/info";
                default -> "/topic/alerts";
            };

            biMessageBroker.broadcast(destination, alert);

            if ("CRITICAL".equals(alert.getAlertLevel())) {
                biMessageBroker.broadcast("/queue/admin/alerts", alert, "ADMIN");
            }
        } catch (Exception e) {
            log.error("推送警报信息失败", e);
        }
    }

    @Override
    @Async
    public void pushRegionData(Map<String, Object> data) {
        try {
            log.debug("推送区域数据：{} 个区域", ((Map<?, ?>) data).size());
            biMessageBroker.broadcast("/topic/region-data", data);
        } catch (Exception e) {
            log.error("推送区域数据失败", e);
        }
    }

    @Override
    @Async
    public void pushRanking(List<Map<String, Object>> ranking) {
        try {
            log.debug("推送排行榜数据，共 {} 条记录", ranking.size());
            biMessageBroker.broadcast("/topic/ranking", ranking);
        } catch (Exception e) {
            log.error("推送排行榜数据失败", e);
        }
    }

    @Async
    public void pushToUser(String username, Object message) {
        try {
            log.debug("推送消息到用户：{}", username);
            biMessageBroker.sendToUser(username, message);
        } catch (Exception e) {
            log.error("推送消息到用户失败，用户：{}", username, e);
        }
    }

    @Async
    public void pushToRole(String role, Object message) {
        try {
            log.debug("推送消息到角色：{}", role);
            biMessageBroker.broadcast("/topic/role/" + role.toLowerCase(), message, role);
        } catch (Exception e) {
            log.error("推送消息到角色失败，角色：{}", role, e);
        }
    }
}
