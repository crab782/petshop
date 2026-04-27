package com.petshop.service.impl.risk;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.BrushOrderDetectionRequest;
import com.petshop.entity.risk.RiskBrushOrderDetection;
import com.petshop.entity.risk.RiskBrushUser;
import com.petshop.mapper.risk.BrushOrderDetectionMapper;
import com.petshop.mapper.risk.RiskBrushUserMapper;
import com.petshop.service.risk.BrushOrderDetectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.TimeUnit;

/**
 * 刷单检测服务实现类
 * 负责刷单检测记录管理、IP 监控、设备监控、下单频率监控、风险评分等功能
 *
 * @author PetShop
 * @since 2026-04-27
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BrushOrderDetectionServiceImpl implements BrushOrderDetectionService {

    private final BrushOrderDetectionMapper brushOrderDetectionMapper;
    private final RiskBrushUserMapper riskBrushUserMapper;
    private final RedisTemplate<String, String> redisTemplate;

    private static final BigDecimal THRESHOLD_IP_RISK = new BigDecimal("60");
    private static final BigDecimal THRESHOLD_DEVICE_RISK = new BigDecimal("70");
    private static final BigDecimal THRESHOLD_FREQUENCY_RISK = new BigDecimal("80");
    private static final BigDecimal THRESHOLD_HIGH_RISK = new BigDecimal("80");
    private static final BigDecimal THRESHOLD_CRITICAL_RISK = new BigDecimal("90");

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RiskBrushOrderDetection create(BrushOrderDetectionRequest.CreateRequest request) {
        RiskBrushOrderDetection detection = new RiskBrushOrderDetection();
        detection.setOrderId(request.getOrderId());
        detection.setUserId(request.getUserId());
        detection.setDeviceId(request.getDeviceId());
        detection.setIpAddress(request.getIpAddress());
        detection.setDetectionType(request.getDetectionType());
        detection.setConfidenceScore(request.getConfidenceScore());
        detection.setRelatedOrders(request.getRelatedOrders());
        detection.setPatternDescription(request.getPatternDescription());
        detection.setStatus("pending");

        brushOrderDetectionMapper.insert(detection);
        log.info("创建刷单检测记录成功，ID: {}, OrderID: {}, Type: {}", 
                detection.getId(), detection.getOrderId(), detection.getDetectionType());

        updateRiskUser(detection);

        return detection;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RiskBrushOrderDetection update(BrushOrderDetectionRequest.UpdateRequest request) {
        RiskBrushOrderDetection detection = brushOrderDetectionMapper.selectById(request.getId());
        if (detection == null) {
            throw new RuntimeException("刷单检测记录不存在，ID: " + request.getId());
        }

        if (StringUtils.hasText(request.getStatus())) {
            detection.setStatus(request.getStatus());
        }
        if (StringUtils.hasText(request.getHandleOpinion())) {
            detection.setPatternDescription(request.getHandleOpinion());
        }

        brushOrderDetectionMapper.updateById(detection);
        log.info("更新刷单检测记录成功，ID: {}", request.getId());

        return detection;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Long id) {
        RiskBrushOrderDetection detection = brushOrderDetectionMapper.selectById(id);
        if (detection == null) {
            throw new RuntimeException("刷单检测记录不存在，ID: " + id);
        }

        brushOrderDetectionMapper.deleteById(id);
        log.info("删除刷单检测记录成功，ID: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchAudit(BrushOrderDetectionRequest.BatchAuditRequest request) {
        for (Long id : request.getIds()) {
            RiskBrushOrderDetection detection = brushOrderDetectionMapper.selectById(id);
            if (detection != null) {
                detection.setStatus(request.getStatus());
                brushOrderDetectionMapper.updateById(detection);
            }
        }

        log.info("批量审核刷单检测记录成功，操作类型：{}, 数量：{}", 
                request.getStatus(), request.getIds().size());
    }

    @Override
    public RiskBrushOrderDetection getById(Long id) {
        return brushOrderDetectionMapper.selectById(id);
    }

    @Override
    public Page<RiskBrushOrderDetection> getPage(BrushOrderDetectionRequest request) {
        Page<RiskBrushOrderDetection> page = new Page<>(request.getPageNum(), request.getPageSize());

        LambdaQueryWrapper<RiskBrushOrderDetection> wrapper = new LambdaQueryWrapper<>();

        if (StringUtils.hasText(request.getOrderId())) {
            wrapper.eq(RiskBrushOrderDetection::getOrderId, request.getOrderId());
        }
        if (request.getUserId() != null) {
            wrapper.eq(RiskBrushOrderDetection::getUserId, request.getUserId());
        }
        if (StringUtils.hasText(request.getDeviceId())) {
            wrapper.eq(RiskBrushOrderDetection::getDeviceId, request.getDeviceId());
        }
        if (StringUtils.hasText(request.getIpAddress())) {
            wrapper.eq(RiskBrushOrderDetection::getIpAddress, request.getIpAddress());
        }
        if (StringUtils.hasText(request.getDetectionType())) {
            wrapper.eq(RiskBrushOrderDetection::getDetectionType, request.getDetectionType());
        }
        if (request.getMinConfidenceScore() != null) {
            wrapper.ge(RiskBrushOrderDetection::getConfidenceScore, request.getMinConfidenceScore());
        }
        if (request.getMaxConfidenceScore() != null) {
            wrapper.le(RiskBrushOrderDetection::getConfidenceScore, request.getMaxConfidenceScore());
        }
        if (StringUtils.hasText(request.getStatus())) {
            wrapper.eq(RiskBrushOrderDetection::getStatus, request.getStatus());
        }
        if (request.getStartTime() != null && request.getEndTime() != null) {
            wrapper.between(RiskBrushOrderDetection::getCreatedAt, request.getStartTime(), request.getEndTime());
        }

        wrapper.orderByDesc(RiskBrushOrderDetection::getConfidenceScore)
               .orderByDesc(RiskBrushOrderDetection::getCreatedAt);

        return brushOrderDetectionMapper.selectPage(page, wrapper);
    }

    @Override
    public List<RiskBrushOrderDetection> getPendingDetections() {
        return brushOrderDetectionMapper.selectPendingDetections();
    }

    @Override
    public List<RiskBrushOrderDetection> getHighRiskDetections() {
        return brushOrderDetectionMapper.selectHighRiskDetections();
    }

    @Override
    public List<RiskBrushOrderDetection> getByIpAddress(String ipAddress) {
        return brushOrderDetectionMapper.selectByIpAddress(ipAddress);
    }

    @Override
    public List<RiskBrushOrderDetection> getByDeviceId(String deviceId) {
        return brushOrderDetectionMapper.selectByDeviceId(deviceId);
    }

    @Override
    public List<RiskBrushOrderDetection> getByUserId(Integer userId) {
        List<RiskBrushOrderDetection> detections = new ArrayList<>();
        Long count = brushOrderDetectionMapper.countByUserId(userId);
        if (count > 0) {
            LambdaQueryWrapper<RiskBrushOrderDetection> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(RiskBrushOrderDetection::getUserId, userId)
                   .orderByDesc(RiskBrushOrderDetection::getCreatedAt);
            detections = brushOrderDetectionMapper.selectList(wrapper);
        }
        return detections;
    }

    @Override
    public List<RiskBrushOrderDetection> getByConfidenceScore(BigDecimal confidenceScore) {
        return brushOrderDetectionMapper.selectByConfidenceScore(confidenceScore);
    }

    @Override
    public List<Map<String, Object>> countByDetectionType() {
        return brushOrderDetectionMapper.groupByDetectionType();
    }

    @Override
    public List<Map<String, Object>> countByStatus() {
        return brushOrderDetectionMapper.groupByStatus();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void confirmBrushOrder(Long id, Integer handlerId, String handleOpinion) {
        RiskBrushOrderDetection detection = brushOrderDetectionMapper.selectById(id);
        if (detection == null) {
            throw new RuntimeException("刷单检测记录不存在，ID: " + id);
        }

        detection.setStatus("confirmed");
        brushOrderDetectionMapper.updateById(detection);

        if (detection.getUserId() != null) {
            RiskBrushUser riskUser = riskBrushUserMapper.selectByUserId(detection.getUserId());
            if (riskUser != null && detection.getConfidenceScore().compareTo(THRESHOLD_HIGH_RISK) >= 0) {
                riskUser.setBlacklisted(true);
                riskUser.setBlacklistedAt(LocalDateTime.now());
                riskUser.setBlacklistReason("确认刷单行为：" + handleOpinion);
                riskUserMapper.updateById(riskUser);
            }
        }

        log.info("确认刷单行为成功，ID: {}, HandlerID: {}", id, handlerId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void markAsFalsePositive(Long id, Integer handlerId, String handleOpinion) {
        RiskBrushOrderDetection detection = brushOrderDetectionMapper.selectById(id);
        if (detection == null) {
            throw new RuntimeException("刷单检测记录不存在，ID: " + id);
        }

        detection.setStatus("false_positive");
        brushOrderDetectionMapper.updateById(detection);

        log.info("标记为误报成功，ID: {}, HandlerID: {}", id, handlerId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void ignoreDetection(Long id, Integer handlerId, String handleOpinion) {
        RiskBrushOrderDetection detection = brushOrderDetectionMapper.selectById(id);
        if (detection == null) {
            throw new RuntimeException("刷单检测记录不存在，ID: " + id);
        }

        detection.setStatus("ignored");
        brushOrderDetectionMapper.updateById(detection);

        log.info("忽略检测记录成功，ID: {}, HandlerID: {}", id, handlerId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BigDecimal detectIpRisk(String ipAddress, Integer userId, String deviceId, String orderId) {
        if (!StringUtils.hasText(ipAddress)) {
            return BigDecimal.ZERO;
        }

        String redisKey = "brush_order:ip:" + ipAddress;
        String userIdKey = redisKey + ":users";
        String orderKey = redisKey + ":orders";

        redisTemplate.opsForSet().add(userIdKey, userId.toString());
        redisTemplate.opsForSet().add(orderKey, orderId);

        Long userCount = redisTemplate.opsForSet().size(userIdKey);
        redisTemplate.expire(userIdKey, 24, TimeUnit.HOURS);
        redisTemplate.expire(orderKey, 24, TimeUnit.HOURS);

        if (userCount != null && userCount >= 5) {
            List<String> relatedUserIds = new ArrayList<>(redisTemplate.opsForSet().members(userIdKey));
            List<String> relatedOrders = new ArrayList<>(redisTemplate.opsForSet().members(orderKey));

            RiskBrushOrderDetection detection = new RiskBrushOrderDetection();
            detection.setOrderId(orderId);
            detection.setUserId(userId);
            detection.setIpAddress(ipAddress);
            detection.setDeviceId(deviceId);
            detection.setDetectionType("ip");
            detection.setConfidenceScore(calculateIpConfidence(userCount));
            detection.setRelatedOrders(String.join(",", relatedOrders));
            detection.setPatternDescription("同一 IP 地址下有 " + userCount + " 个不同用户下单");
            detection.setStatus("pending");
            brushOrderDetectionMapper.insert(detection);

            log.warn("检测到 IP 风险，IP: {}, 用户数：{}, 置信度：{}", 
                    ipAddress, userCount, detection.getConfidenceScore());

            return detection.getConfidenceScore();
        }

        return BigDecimal.ZERO;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BigDecimal detectDeviceRisk(String deviceId, Integer userId, String orderId) {
        if (!StringUtils.hasText(deviceId)) {
            return BigDecimal.ZERO;
        }

        String redisKey = "brush_order:device:" + deviceId;
        String userIdKey = redisKey + ":users";
        String orderKey = redisKey + ":orders";

        redisTemplate.opsForSet().add(userIdKey, userId.toString());
        redisTemplate.opsForSet().add(orderKey, orderId);

        Long userCount = redisTemplate.opsForSet().size(userIdKey);
        redisTemplate.expire(userIdKey, 24, TimeUnit.HOURS);
        redisTemplate.expire(orderKey, 24, TimeUnit.HOURS);

        if (userCount != null && userCount >= 3) {
            List<String> relatedUserIds = new ArrayList<>(redisTemplate.opsForSet().members(userIdKey));
            List<String> relatedOrders = new ArrayList<>(redisTemplate.opsForSet().members(orderKey));

            RiskBrushOrderDetection detection = new RiskBrushOrderDetection();
            detection.setOrderId(orderId);
            detection.setUserId(userId);
            detection.setDeviceId(deviceId);
            detection.setDetectionType("device");
            detection.setConfidenceScore(calculateDeviceConfidence(userCount));
            detection.setRelatedOrders(String.join(",", relatedOrders));
            detection.setPatternDescription("同一设备 ID 下有 " + userCount + " 个不同用户下单");
            detection.setStatus("pending");
            brushOrderDetectionMapper.insert(detection);

            log.warn("检测到设备风险，DeviceID: {}, 用户数：{}, 置信度：{}", 
                    deviceId, userCount, detection.getConfidenceScore());

            return detection.getConfidenceScore();
        }

        return BigDecimal.ZERO;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BigDecimal detectFrequencyRisk(Integer userId, String orderId) {
        if (userId == null) {
            return BigDecimal.ZERO;
        }

        String redisKey = "brush_order:user:" + userId + ":orders";
        redisTemplate.opsForList().rightPush(redisKey, orderId);
        redisTemplate.expire(redisKey, 5, TimeUnit.MINUTES);

        Long orderCount = redisTemplate.opsForList().size(redisKey);

        if (orderCount != null && orderCount >= 10) {
            List<String> relatedOrders = redisTemplate.opsForList().range(redisKey, 0, -1);

            RiskBrushOrderDetection detection = new RiskBrushOrderDetection();
            detection.setOrderId(orderId);
            detection.setUserId(userId);
            detection.setDetectionType("frequency");
            detection.setConfidenceScore(calculateFrequencyConfidence(orderCount));
            detection.setRelatedOrders(String.join(",", relatedOrders));
            detection.setPatternDescription("用户在 5 分钟内下单 " + orderCount + " 次");
            detection.setStatus("pending");
            brushOrderDetectionMapper.insert(detection);

            log.warn("检测到频率风险，UserID: {}, 订单数：{}, 置信度：{}", 
                    userId, orderCount, detection.getConfidenceScore());

            return detection.getConfidenceScore();
        }

        return BigDecimal.ZERO;
    }

    @Override
    public BigDecimal calculateRiskScore(Integer userId) {
        List<RiskBrushOrderDetection> detections = getByUserId(userId);
        if (detections.isEmpty()) {
            return BigDecimal.ZERO;
        }

        BigDecimal totalScore = BigDecimal.ZERO;
        int ipRiskCount = 0;
        int deviceRiskCount = 0;
        int frequencyRiskCount = 0;

        for (RiskBrushOrderDetection detection : detections) {
            totalScore = totalScore.add(detection.getConfidenceScore());

            switch (detection.getDetectionType()) {
                case "ip":
                    ipRiskCount++;
                    break;
                case "device":
                    deviceRiskCount++;
                    break;
                case "frequency":
                    frequencyRiskCount++;
                    break;
            }
        }

        BigDecimal avgScore = totalScore.divide(BigDecimal.valueOf(detections.size()), 2, BigDecimal.ROUND_HALF_UP);

        BigDecimal multipleRiskBonus = BigDecimal.ZERO;
        if (ipRiskCount > 0 && deviceRiskCount > 0) {
            multipleRiskBonus = multipleRiskBonus.add(BigDecimal.valueOf(10));
        }
        if (ipRiskCount > 0 && frequencyRiskCount > 0) {
            multipleRiskBonus = multipleRiskBonus.add(BigDecimal.valueOf(10));
        }
        if (deviceRiskCount > 0 && frequencyRiskCount > 0) {
            multipleRiskBonus = multipleRiskBonus.add(BigDecimal.valueOf(10));
        }
        if (ipRiskCount > 0 && deviceRiskCount > 0 && frequencyRiskCount > 0) {
            multipleRiskBonus = multipleRiskBonus.add(BigDecimal.valueOf(20));
        }

        BigDecimal finalScore = avgScore.add(multipleRiskBonus);
        if (finalScore.compareTo(BigDecimal.valueOf(100)) > 0) {
            finalScore = BigDecimal.valueOf(100);
        }

        log.info("用户风险评分计算完成，UserID: {}, 评分：{}", userId, finalScore);
        return finalScore;
    }

    @Override
    public String assessRiskLevel(BigDecimal riskScore) {
        if (riskScore.compareTo(THRESHOLD_CRITICAL_RISK) >= 0) {
            return "critical";
        } else if (riskScore.compareTo(THRESHOLD_HIGH_RISK) >= 0) {
            return "high";
        } else if (riskScore.compareTo(BigDecimal.valueOf(50)) >= 0) {
            return "medium";
        } else {
            return "low";
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void blacklistUser(Integer userId, String reason) {
        RiskBrushUser riskUser = riskBrushUserMapper.selectByUserId(userId);
        if (riskUser == null) {
            riskUser = new RiskBrushUser();
            riskUser.setUserId(userId);
            riskUser.setRiskScore(BigDecimal.valueOf(100));
            riskUser.setRiskLevel("critical");
            riskUser.setDetectionCount(1);
            riskUser.setPatternType("pattern_abnormal");
            riskUser.setPatternDescription(reason);
            riskUser.setBlacklisted(true);
            riskUser.setBlacklistedAt(LocalDateTime.now());
            riskUser.setBlacklistReason(reason);
            riskUser.setStatus("confirmed");
            riskBrushUserMapper.insert(riskUser);
        } else {
            riskUser.setBlacklisted(true);
            riskUser.setBlacklistedAt(LocalDateTime.now());
            riskUser.setBlacklistReason(reason);
            riskUser.setRiskScore(BigDecimal.valueOf(100));
            riskUser.setRiskLevel("critical");
            riskBrushUserMapper.updateById(riskUser);
        }

        log.info("将用户加入黑名单成功，UserID: {}, 原因：{}", userId, reason);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void removeFromBlacklist(Integer userId) {
        RiskBrushUser riskUser = riskBrushUserMapper.selectByUserId(userId);
        if (riskUser != null) {
            riskUser.setBlacklisted(false);
            riskUser.setBlacklistedAt(null);
            riskUser.setBlacklistReason(null);
            riskBrushUserMapper.updateById(riskUser);
            log.info("从黑名单移除用户成功，UserID: {}", userId);
        }
    }

    private BigDecimal calculateIpConfidence(Long userCount) {
        if (userCount >= 10) {
            return BigDecimal.valueOf(95);
        } else if (userCount >= 7) {
            return BigDecimal.valueOf(85);
        } else if (userCount >= 5) {
            return BigDecimal.valueOf(75);
        } else {
            return BigDecimal.valueOf(50);
        }
    }

    private BigDecimal calculateDeviceConfidence(Long userCount) {
        if (userCount >= 5) {
            return BigDecimal.valueOf(95);
        } else if (userCount >= 4) {
            return BigDecimal.valueOf(85);
        } else if (userCount >= 3) {
            return BigDecimal.valueOf(75);
        } else {
            return BigDecimal.valueOf(50);
        }
    }

    private BigDecimal calculateFrequencyConfidence(Long orderCount) {
        if (orderCount >= 20) {
            return BigDecimal.valueOf(95);
        } else if (orderCount >= 15) {
            return BigDecimal.valueOf(85);
        } else if (orderCount >= 10) {
            return BigDecimal.valueOf(75);
        } else {
            return BigDecimal.valueOf(50);
        }
    }

    @Transactional(rollbackFor = Exception.class)
    void updateRiskUser(RiskBrushOrderDetection detection) {
        if (detection.getUserId() == null) {
            return;
        }

        RiskBrushUser riskUser = riskBrushUserMapper.selectByUserId(detection.getUserId());
        if (riskUser == null) {
            riskUser = new RiskBrushUser();
            riskUser.setUserId(detection.getUserId());
            riskUser.setIpAddress(detection.getIpAddress());
            riskUser.setDeviceId(detection.getDeviceId());
            riskUser.setRiskScore(detection.getConfidenceScore());
            riskUser.setRiskLevel(assessRiskLevel(detection.getConfidenceScore()));
            riskUser.setDetectionCount(1);
            riskUser.setPatternType(detection.getDetectionType());
            riskUser.setPatternDescription(detection.getPatternDescription());
            riskUser.setStatus("pending");
            riskBrushUserMapper.insert(riskUser);
        } else {
            BigDecimal newRiskScore = riskUser.getRiskScore().add(detection.getConfidenceScore())
                    .divide(BigDecimal.valueOf(2), 2, BigDecimal.ROUND_HALF_UP);
            riskUser.setRiskScore(newRiskScore);
            riskUser.setRiskLevel(assessRiskLevel(newRiskScore));
            riskUser.setDetectionCount(riskUser.getDetectionCount() + 1);
            riskUser.setIpAddress(detection.getIpAddress());
            riskUser.setDeviceId(detection.getDeviceId());
            riskBrushUserMapper.updateById(riskUser);
        }

        if (detection.getConfidenceScore().compareTo(THRESHOLD_HIGH_RISK) >= 0) {
            blacklistUser(detection.getUserId(), "高风险刷单行为：" + detection.getPatternDescription());
        }
    }
}
