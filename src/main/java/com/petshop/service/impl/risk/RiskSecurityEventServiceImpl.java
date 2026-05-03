package com.petshop.service.impl.risk;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.risk.SecurityStatisticsDTO;
import com.petshop.entity.risk.RiskSecurityEvent;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.risk.RiskSecurityEventMapper;
import com.petshop.service.risk.RiskSecurityService;
import com.petshop.service.CacheService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
public class RiskSecurityEventServiceImpl extends ServiceImpl<RiskSecurityEventMapper, RiskSecurityEvent>
        implements RiskSecurityService {

    @Autowired
    private RiskSecurityEventMapper riskSecurityEventMapper;

    @Autowired
    private CacheService cacheService;

    private static final Map<String, Long> IP_BLACKLIST = new ConcurrentHashMap<>();

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean recordSecurityEvent(String eventType, String level, String description, String sourceIp, Integer userId) {
        try {
            log.info("记录安全事件，eventType: {}, level: {}, sourceIp: {}", eventType, level, sourceIp);
            
            RiskSecurityEvent event = new RiskSecurityEvent();
            event.setEventType(eventType);
            event.setEventLevel(level);
            event.setSourceIp(sourceIp);
            event.setDescription(description);
            event.setUserId(userId);
            event.setStatus("pending");
            
            boolean success = save(event);
            if (success) {
                log.info("安全事件记录成功，id: {}", event.getId());
            }
            return success;
            
        } catch (Exception e) {
            log.error("记录安全事件失败", e);
            throw new BusinessException("记录安全事件失败：" + e.getMessage());
        }
    }

    @Override
    public boolean checkLoginSecurity(Integer userId, String ipAddress, String userAgent) {
        log.debug("检查登录安全性，userId: {}, ipAddress: {}", userId, ipAddress);
        
        if (isIPBlacklisted(ipAddress)) {
            log.warn("登录 IP 在黑名单中，ipAddress: {}", ipAddress);
            return false;
        }
        
        if (detectBruteForce(userId, 30, 5)) {
            log.warn("检测到暴力破解，userId: {}", userId);
            return false;
        }
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean logLoginAttempt(Integer userId, String ipAddress, boolean success, String userAgent) {
        try {
            log.debug("记录登录尝试，userId: {}, ipAddress: {}, success: {}", userId, ipAddress, success);
            
            String key = "login:fail:" + userId + ":" + ipAddress;
            if (!success) {
                cacheService.increment(key);
            }
            
            if (!success) {
                recordSecurityEvent("login_fail", "low", "登录失败", ipAddress, userId);
            }
            
            return true;
        } catch (Exception e) {
            log.error("记录登录尝试失败", e);
            return false;
        }
    }

    @Override
    public boolean detectBruteForce(Integer userId, int minutes, int threshold) {
        log.debug("检测暴力破解，userId: {}, minutes: {}, threshold: {}", userId, minutes, threshold);
        
        String key = "login:fail:" + userId;
        Optional<Long> countOpt = cacheService.get(key, Long.class);
        if (countOpt.isPresent()) {
            return countOpt.get() >= threshold;
        }
        
        LocalDateTime startTime = LocalDateTime.now().minusMinutes(minutes);
        LambdaQueryWrapper<RiskSecurityEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskSecurityEvent::getUserId, userId)
                .eq(RiskSecurityEvent::getEventType, "login_fail")
                .between(RiskSecurityEvent::getCreatedAt, startTime, LocalDateTime.now());
        
        long count = count(wrapper);
        return count >= threshold;
    }

    @Override
    public boolean detectAndBlockAttack(String ipAddress, String attackType) {
        log.warn("检测攻击，ipAddress: {}, attackType: {}", ipAddress, attackType);
        
        recordSecurityEvent(attackType, "high", "检测到攻击：" + attackType, ipAddress, null);
        
        addToIPBlacklist(ipAddress, "攻击检测：" + attackType, 60 * 24);
        
        return true;
    }

    @Override
    public Page<RiskSecurityEvent> getSecurityEvents(Page<RiskSecurityEvent> page, String eventType, String level, LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("查询安全事件列表");
        
        LambdaQueryWrapper<RiskSecurityEvent> wrapper = new LambdaQueryWrapper<>();
        
        if (StrUtil.isNotBlank(eventType)) {
            wrapper.eq(RiskSecurityEvent::getEventType, eventType);
        }
        
        if (StrUtil.isNotBlank(level)) {
            wrapper.eq(RiskSecurityEvent::getEventLevel, level);
        }
        
        if (startTime != null && endTime != null) {
            wrapper.between(RiskSecurityEvent::getCreatedAt, startTime, endTime);
        }
        
        wrapper.orderByDesc(RiskSecurityEvent::getCreatedAt);
        
        return page(page, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean handleSecurityEvent(Integer id, Integer handlerId, String status) {
        try {
            log.info("处理安全事件，id: {}, handlerId: {}, status: {}", id, handlerId, status);
            
            RiskSecurityEvent event = getById(id);
            if (event == null) {
                throw new BusinessException("安全事件不存在");
            }
            
            event.setStatus(status);
            event.setHandlerId(handlerId);
            
            boolean success = updateById(event);
            if (success) {
                log.info("安全事件处理完成，id: {}, status: {}", id, status);
            }
            return success;
            
        } catch (Exception e) {
            log.error("处理安全事件失败", e);
            throw new BusinessException("处理安全事件失败：" + e.getMessage());
        }
    }

    @Override
    public SecurityStatisticsDTO getSecurityStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("统计安全事件数据，timeRange: {} - {}", startTime, endTime);
        
        try {
            LambdaQueryWrapper<RiskSecurityEvent> wrapper = new LambdaQueryWrapper<>();
            wrapper.between(RiskSecurityEvent::getCreatedAt, startTime, endTime);
            
            List<RiskSecurityEvent> events = list(wrapper);
            
            long highRiskEvents = events.stream()
                    .filter(e -> "high".equals(e.getEventLevel()) || "critical".equals(e.getEventLevel()))
                    .count();
            
            long mediumRiskEvents = events.stream()
                    .filter(e -> "medium".equals(e.getEventLevel()))
                    .count();
            
            long lowRiskEvents = events.stream()
                    .filter(e -> "low".equals(e.getEventLevel()))
                    .count();
            
            long pendingEvents = events.stream()
                    .filter(e -> "pending".equals(e.getStatus()))
                    .count();
            
            long handledEvents = events.stream()
                    .filter(e -> "resolved".equals(e.getStatus()) || "closed".equals(e.getStatus()))
                    .count();
            
            long loginFailCount = events.stream()
                    .filter(e -> "login_fail".equals(e.getEventType()))
                    .count();
            
            long attackCount = events.stream()
                    .filter(e -> e.getEventType().contains("attack") || e.getEventType().contains("intrusion"))
                    .count();
            
            return SecurityStatisticsDTO.builder()
                    .totalEvents((long) events.size())
                    .pendingEvents(pendingEvents)
                    .handledEvents(handledEvents)
                    .loginFailCount(loginFailCount)
                    .attackCount(attackCount)
                    .highRiskEvents(highRiskEvents)
                    .mediumRiskEvents(mediumRiskEvents)
                    .lowRiskEvents(lowRiskEvents)
                    .build();
                    
        } catch (Exception e) {
            log.error("统计安全事件数据失败", e);
            throw new BusinessException("统计安全事件数据失败：" + e.getMessage());
        }
    }

    @Override
    public Page<?> getVulnerabilities(Page<?> page, String status) {
        log.debug("查询漏洞列表");
        return page;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean recordVulnerability(String vulnerabilityType, String severity, String description, String affectedSystem) {
        try {
            log.info("记录漏洞，vulnerabilityType: {}, severity: {}", vulnerabilityType, severity);
            return true;
        } catch (Exception e) {
            log.error("记录漏洞失败", e);
            throw new BusinessException("记录漏洞失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean fixVulnerability(Integer id, Integer handlerId, String fixSolution) {
        try {
            log.info("修复漏洞，id: {}, handlerId: {}", id, handlerId);
            return true;
        } catch (Exception e) {
            log.error("修复漏洞失败", e);
            throw new BusinessException("修复漏洞失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean addToIPBlacklist(String ipAddress, String reason, long duration) {
        try {
            log.info("添加 IP 到黑名单，ipAddress: {}, reason: {}, duration: {} minutes", ipAddress, reason, duration);
            
            IP_BLACKLIST.put(ipAddress, System.currentTimeMillis() + duration * 60 * 1000);
            
            String key = "ip:blacklist:" + ipAddress;
            cacheService.put(key, reason, duration);
            
            return true;
        } catch (Exception e) {
            log.error("添加 IP 到黑名单失败", e);
            return false;
        }
    }

    @Override
    public boolean isIPBlacklisted(String ipAddress) {
        Long expireTime = IP_BLACKLIST.get(ipAddress);
        if (expireTime != null) {
            if (System.currentTimeMillis() < expireTime) {
                return true;
            } else {
                IP_BLACKLIST.remove(ipAddress);
            }
        }
        
        String key = "ip:blacklist:" + ipAddress;
        return cacheService.containsKey(key);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean removeFromIPBlacklist(String ipAddress) {
        try {
            log.info("从黑名单移除 IP，ipAddress: {}", ipAddress);
            
            IP_BLACKLIST.remove(ipAddress);
            
            String key = "ip:blacklist:" + ipAddress;
            cacheService.evict(key);
            
            return true;
        } catch (Exception e) {
            log.error("从黑名单移除 IP 失败", e);
            return false;
        }
    }

    @Override
    public Map<String, Object> getAttackStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("获取攻击统计");
        
        Map<String, Object> stats = new HashMap<>();
        
        LambdaQueryWrapper<RiskSecurityEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskSecurityEvent::getCreatedAt, startTime, endTime);
        
        List<RiskSecurityEvent> events = list(wrapper);
        
        stats.put("total", events.size());
        stats.put("byType", events.stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        RiskSecurityEvent::getEventType,
                        java.util.stream.Collectors.counting())));
        
        return stats;
    }

    @Override
    public String exportSecurityEvents(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("导出安全事件");
        
        LambdaQueryWrapper<RiskSecurityEvent> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskSecurityEvent::getCreatedAt, startTime, endTime);
        
        List<RiskSecurityEvent> events = list(wrapper);
        StringBuilder csv = new StringBuilder();
        
        csv.append("ID，事件类型，事件等级，来源 IP，目标 URL，用户 ID，描述，状态，创建时间\n");
        
        for (RiskSecurityEvent event : events) {
            csv.append(event.getId()).append(",")
                    .append(event.getEventType()).append(",")
                    .append(event.getEventLevel()).append(",")
                    .append(event.getSourceIp()).append(",")
                    .append(event.getTargetUrl()).append(",")
                    .append(event.getUserId()).append(",")
                    .append(event.getDescription()).append(",")
                    .append(event.getStatus()).append(",")
                    .append(event.getCreatedAt()).append("\n");
        }
        
        return csv.toString();
    }
}
