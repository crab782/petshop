package com.petshop.service.audit;

import com.petshop.entity.audit.AuditLoginLog;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.concurrent.TimeUnit;

/**
 * 异地登录检测服务
 */
@Service
public class AbnormalLoginDetectionService {

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    @Autowired
    private IpLocationService ipLocationService;

    private static final String LOGIN_HISTORY_KEY = "audit:login:history:";
    private static final double EARTH_RADIUS_KM = 6371.0;

    /**
     * 检测是否为异常登录
     */
    public boolean isAbnormalLogin(Integer userId, String currentIp) {
        if (userId == null || currentIp == null) {
            return false;
        }

        try {
            // 获取用户最近一次登录地点
            String lastLoginLocation = getLastLoginLocation(userId);
            String currentLocation = ipLocationService.parseIpLocation(currentIp);

            if (lastLoginLocation == null) {
                // 首次登录，不判定为异常
                return false;
            }

            // 如果地点不同，标记为异常
            // TODO: 可以实现更复杂的距离计算算法
            return !lastLoginLocation.equals(currentLocation);
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * 记录登录地点
     */
    public void recordLoginLocation(Integer userId, String ip, String location) {
        if (userId == null || ip == null) {
            return;
        }

        String key = LOGIN_HISTORY_KEY + userId;
        redisTemplate.opsForValue().set(key, location, 30, TimeUnit.DAYS);
    }

    /**
     * 获取最后一次登录地点
     */
    private String getLastLoginLocation(Integer userId) {
        String key = LOGIN_HISTORY_KEY + userId;
        Object location = redisTemplate.opsForValue().get(key);
        return location != null ? (String) location : null;
    }

    /**
     * 计算两个地点之间的距离（简化版）
     */
    private double calculateDistance(String location1, String location2) {
        // TODO: 实现基于经纬度的距离计算
        // 这里简化处理，如果地点名称不同则认为距离很远
        return location1.equals(location2) ? 0 : 1000;
    }
}
