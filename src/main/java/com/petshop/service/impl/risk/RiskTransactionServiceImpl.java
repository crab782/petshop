package com.petshop.service.impl.risk;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.request.RiskTransactionQueryRequest;
import com.petshop.dto.risk.TransactionRiskDTO;
import com.petshop.dto.risk.TransactionStatisticsDTO;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.RiskTransactionRecord;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.risk.RiskTransactionRecordMapper;
import com.petshop.service.risk.RiskTransactionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 交易风控 Service 实现类
 * 负责交易风险检测、评估、预警等核心风控功能的实现
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Slf4j
@Service
public class RiskTransactionServiceImpl extends ServiceImpl<RiskTransactionRecordMapper, RiskTransactionRecord>
        implements RiskTransactionService {

    @Autowired
    private RiskTransactionRecordMapper riskTransactionRecordMapper;

    @Override
    public PageResult<RiskTransactionRecord> getList(RiskTransactionQueryRequest request) {
        log.info("查询交易风险列表，request: {}", request);
        
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        
        if (StrUtil.isNotBlank(request.getRiskType())) {
            wrapper.eq(RiskTransactionRecord::getRiskType, request.getRiskType());
        }
        if (StrUtil.isNotBlank(request.getRiskLevel())) {
            wrapper.eq(RiskTransactionRecord::getRiskLevel, request.getRiskLevel());
        }
        if (StrUtil.isNotBlank(request.getHandleStatus())) {
            wrapper.eq(RiskTransactionRecord::getStatus, request.getHandleStatus());
        }
        if (StrUtil.isNotBlank(request.getStartTime())) {
            wrapper.ge(RiskTransactionRecord::getCreatedAt, LocalDateTime.parse(request.getStartTime(), DateTimeFormatter.ISO_DATE_TIME));
        }
        if (StrUtil.isNotBlank(request.getEndTime())) {
            wrapper.le(RiskTransactionRecord::getCreatedAt, LocalDateTime.parse(request.getEndTime(), DateTimeFormatter.ISO_DATE_TIME));
        }
        if (StrUtil.isNotBlank(request.getKeyword())) {
            wrapper.like(RiskTransactionRecord::getDescription, request.getKeyword());
        }
        
        wrapper.orderByDesc(RiskTransactionRecord::getCreatedAt);
        
        Page<RiskTransactionRecord> page = new Page<>(request.getPage(), request.getSize());
        Page<RiskTransactionRecord> result = page(page, wrapper);
        
        return new PageResult<>(result.getRecords(), result.getTotal(), (long) request.getPage(), (long) request.getSize());
    }

    @Override
    public RiskTransactionRecord getDetail(Long id) {
        log.info("获取交易风险详情，id: {}", id);
        return getById(id.intValue());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void handleRisk(Long id, String handleType, String handleResult, String handleRemark, Long handlerId) {
        log.info("处理交易风险，id: {}, handleType: {}", id, handleType);
        
        RiskTransactionRecord record = getById(id.intValue());
        if (record == null) {
            throw new BusinessException("风险记录不存在");
        }
        
        record.setStatus("resolved");
        record.setHandlerId(handlerId != null ? handlerId.intValue() : null);
        record.setHandleResult(handleResult);
        updateById(record);
    }

    @Override
    public PageResult<RiskTransactionRecord> getBrushList(Integer page, Integer size, String detectStatus, String startTime, String endTime) {
        log.info("获取刷单检测列表");
        
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskTransactionRecord::getRiskType, "brush_order");
        
        if (StrUtil.isNotBlank(detectStatus)) {
            wrapper.eq(RiskTransactionRecord::getStatus, detectStatus);
        }
        if (StrUtil.isNotBlank(startTime)) {
            wrapper.ge(RiskTransactionRecord::getCreatedAt, LocalDateTime.parse(startTime, DateTimeFormatter.ISO_DATE_TIME));
        }
        if (StrUtil.isNotBlank(endTime)) {
            wrapper.le(RiskTransactionRecord::getCreatedAt, LocalDateTime.parse(endTime, DateTimeFormatter.ISO_DATE_TIME));
        }
        
        wrapper.orderByDesc(RiskTransactionRecord::getCreatedAt);
        
        Page<RiskTransactionRecord> pageResult = new Page<>(page, size);
        Page<RiskTransactionRecord> result = page(pageResult, wrapper);
        
        return new PageResult<>(result.getRecords(), result.getTotal(), page.longValue(), size.longValue());
    }

    @Override
    public PageResult<RiskTransactionRecord> getMaliciousList(Integer page, Integer size, String maliciousType, String handleStatus) {
        log.info("获取恶意订单列表");
        
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskTransactionRecord::getRiskType, "malicious_order");
        
        if (StrUtil.isNotBlank(maliciousType)) {
            wrapper.eq(RiskTransactionRecord::getRiskType, maliciousType);
        }
        if (StrUtil.isNotBlank(handleStatus)) {
            wrapper.eq(RiskTransactionRecord::getStatus, handleStatus);
        }
        
        wrapper.orderByDesc(RiskTransactionRecord::getCreatedAt);
        
        Page<RiskTransactionRecord> pageResult = new Page<>(page, size);
        Page<RiskTransactionRecord> result = page(pageResult, wrapper);
        
        return new PageResult<>(result.getRecords(), result.getTotal(), page.longValue(), size.longValue());
    }

    @Override
    public PageResult<RiskTransactionRecord> getWarningList(Integer page, Integer size, String warningLevel, String warningType) {
        log.info("获取交易预警列表");
        
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        
        if (StrUtil.isNotBlank(warningLevel)) {
            wrapper.eq(RiskTransactionRecord::getRiskLevel, warningLevel);
        }
        if (StrUtil.isNotBlank(warningType)) {
            wrapper.eq(RiskTransactionRecord::getRiskType, warningType);
        }
        
        wrapper.orderByDesc(RiskTransactionRecord::getCreatedAt);
        
        Page<RiskTransactionRecord> pageResult = new Page<>(page, size);
        Page<RiskTransactionRecord> result = page(pageResult, wrapper);
        
        return new PageResult<>(result.getRecords(), result.getTotal(), page.longValue(), size.longValue());
    }

    @Override
    public Map<String, Object> getStatistics(String startTime, String endTime) {
        log.info("获取交易风险统计，startTime: {}, endTime: {}", startTime, endTime);
        
        LocalDateTime start = StrUtil.isNotBlank(startTime) ? LocalDateTime.parse(startTime, DateTimeFormatter.ISO_DATE_TIME) : LocalDateTime.now().minusDays(30);
        LocalDateTime end = StrUtil.isNotBlank(endTime) ? LocalDateTime.parse(endTime, DateTimeFormatter.ISO_DATE_TIME) : LocalDateTime.now();
        
        TransactionStatisticsDTO dto = getRiskStatistics(start, end);
        
        Map<String, Object> result = new HashMap<>();
        result.put("totalTransactions", dto.getTotalTransactions());
        result.put("highRiskCount", dto.getHighRiskCount());
        result.put("mediumRiskCount", dto.getMediumRiskCount());
        result.put("lowRiskCount", dto.getLowRiskCount());
        result.put("pendingCount", dto.getPendingCount());
        result.put("resolvedCount", dto.getResolvedCount());
        result.put("averageRiskScore", dto.getAverageRiskScore());
        
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchHandleRisk(List<Long> ids, String handleType, String handleRemark) {
        log.info("批量处理交易风险，ids: {}, handleType: {}", ids, handleType);
        
        for (Long id : ids) {
            try {
                handleRisk(id, handleType, null, handleRemark, null);
            } catch (Exception e) {
                log.error("处理风险记录失败，id: {}", id, e);
            }
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TransactionRiskDTO detectTransactionRisk(String transactionId, Integer userId, Integer merchantId, BigDecimal amount) {
        log.info("开始检测交易风险，transactionId: {}, userId: {}, merchantId: {}, amount: {}", 
                transactionId, userId, merchantId, amount);
        
        try {
            // 1. 虚假交易检测
            boolean isFakeTransaction = detectFakeTransaction(userId, merchantId, 
                    LocalDateTime.now().minusDays(7), LocalDateTime.now());
            
            // 2. 恶意下单检测
            boolean isMaliciousOrder = detectMaliciousOrder(userId, 10, 60);
            
            // 3. 刷单检测
            TransactionRiskDTO brushOrderResult = detectBrushOrder(transactionId);
            
            // 4. 综合风险评估
            int riskScore = calculateRiskScore(isFakeTransaction, isMaliciousOrder, brushOrderResult, amount);
            String riskLevel = determineRiskLevel(riskScore);
            String riskType = determineRiskType(isFakeTransaction, isMaliciousOrder, brushOrderResult);
            String description = buildRiskDescription(isFakeTransaction, isMaliciousOrder, brushOrderResult);
            
            // 5. 创建风险记录
            if (riskScore >= 60) {
                RiskTransactionRecord record = new RiskTransactionRecord();
                record.setTransactionId(transactionId);
                record.setUserId(userId);
                record.setMerchantId(merchantId);
                record.setRiskType(riskType);
                record.setRiskLevel(riskLevel);
                record.setRiskScore(new BigDecimal(riskScore));
                record.setDescription(description);
                record.setStatus("pending");
                record.setEvidence(buildEvidence(isFakeTransaction, isMaliciousOrder, brushOrderResult));
                
                save(record);
                log.warn("检测到高风险交易，已创建风险记录，transactionId: {}, riskScore: {}", transactionId, riskScore);
            }
            
            // 6. 返回检测结果
            return TransactionRiskDTO.builder()
                    .riskLevel(riskLevel)
                    .riskScore(riskScore)
                    .riskType(riskType)
                    .riskDescription(description)
                    .build();
                    
        } catch (Exception e) {
            log.error("交易风险检测失败，transactionId: {}", transactionId, e);
            throw new BusinessException("交易风险检测失败：" + e.getMessage());
        }
    }

    @Override
    public boolean detectFakeTransaction(Integer userId, Integer merchantId, LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("检测虚假交易，userId: {}, merchantId: {}, timeRange: {} - {}", userId, merchantId, startTime, endTime);
        
        // 1. 统计指定时间内的交易次数
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskTransactionRecord::getUserId, userId)
                .eq(RiskTransactionRecord::getMerchantId, merchantId)
                .between(RiskTransactionRecord::getCreatedAt, startTime, endTime);
        
        long count = count(wrapper);
        
        // 2. 短时间内交易次数过多（阈值：7 天内超过 10 次）
        if (count > 10) {
            log.warn("检测到疑似虚假交易，userId: {}, merchantId: {}, count: {}", userId, merchantId, count);
            return true;
        }
        
        // 3. 检查是否存在相同金额的交易
        // TODO: 需要结合订单表进行更详细的检测
        
        return false;
    }

    @Override
    public boolean detectMaliciousOrder(Integer userId, int limit, int minutes) {
        log.debug("检测恶意下单，userId: {}, limit: {}, minutes: {}", userId, limit, minutes);
        
        LocalDateTime startTime = LocalDateTime.now().minusMinutes(minutes);
        
        // 1. 统计用户在指定时间窗口内的下单次数
        // TODO: 需要结合订单表进行统计
        
        // 2. 如果超过阈值，判定为恶意下单
        // 这里使用简化的逻辑，实际需要查询订单表
        
        return false;
    }

    @Override
    public TransactionRiskDTO detectBrushOrder(String orderId) {
        log.info("检测刷单行为，orderId: {}", orderId);
        
        // 1. 获取订单信息
        // TODO: 查询订单表获取订单详情
        
        // 2. 检查是否存在相同设备 ID 的多个订单
        // TODO: 查询相同设备 ID 的订单数量
        
        // 3. 检查是否存在相同 IP 地址的多个订单
        // TODO: 查询相同 IP 地址的订单数量
        
        // 4. 检查订单模式是否异常（相同商品、相同金额等）
        // TODO: 分析订单模式
        
        // 5. 计算置信度评分
        int confidenceScore = 0;
        String detectionType = "behavior";
        String patternDescription = "正常交易";
        
        // 示例逻辑
        if (confidenceScore >= 80) {
            return TransactionRiskDTO.builder()
                    .riskLevel("high")
                    .riskScore(confidenceScore)
                    .riskType("brush_order")
                    .riskDescription("检测到疑似刷单行为：" + patternDescription)
                    .build();
        }
        
        return TransactionRiskDTO.builder()
                .riskLevel("low")
                .riskScore(confidenceScore)
                .riskType("none")
                .riskDescription("未检测到刷单行为")
                .build();
    }

    @Override
    public TransactionRiskDTO assessTransactionRisk(String transactionId) {
        log.info("评估交易风险，transactionId: {}", transactionId);
        
        // 1. 查询已存在的风险记录
        RiskTransactionRecord record = getOne(new LambdaQueryWrapper<RiskTransactionRecord>()
                .eq(RiskTransactionRecord::getTransactionId, transactionId));
        
        if (record != null) {
            return TransactionRiskDTO.builder()
                    .riskLevel(record.getRiskLevel())
                    .riskScore(record.getRiskScore().intValue())
                    .riskType(record.getRiskType())
                    .riskDescription(record.getDescription())
                    .build();
        }
        
        // 2. 如果不存在，进行风险评估
        // TODO: 获取交易详情并进行评估
        
        return TransactionRiskDTO.builder()
                .riskLevel("low")
                .riskScore(0)
                .riskType("none")
                .riskDescription("未检测到风险")
                .build();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean addRiskRecord(RiskTransactionRecord record) {
        try {
            log.info("添加交易风险记录，transactionId: {}, riskType: {}", 
                    record.getTransactionId(), record.getRiskType());
            
            boolean success = save(record);
            if (success) {
                log.info("交易风险记录添加成功，id: {}", record.getId());
            }
            return success;
        } catch (Exception e) {
            log.error("添加交易风险记录失败", e);
            throw new BusinessException("添加风险记录失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateRiskStatus(Integer id, String status, Integer handlerId, String handleResult) {
        try {
            log.info("更新风险记录状态，id: {}, status: {}, handlerId: {}", id, status, handlerId);
            
            RiskTransactionRecord record = getById(id);
            if (record == null) {
                log.error("风险记录不存在，id: {}", id);
                throw new BusinessException("风险记录不存在");
            }
            
            record.setStatus(status);
            record.setHandlerId(handlerId);
            record.setHandleResult(handleResult);
            
            boolean success = updateById(record);
            if (success) {
                log.info("风险记录状态更新成功，id: {}, newStatus: {}", id, status);
            }
            return success;
        } catch (Exception e) {
            log.error("更新风险记录状态失败，id: {}", id, e);
            throw new BusinessException("更新风险记录状态失败：" + e.getMessage());
        }
    }

    @Override
    public Page<RiskTransactionRecord> getPendingRisks(Page<RiskTransactionRecord> page) {
        log.debug("查询待处理风险列表");
        
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskTransactionRecord::getStatus, "pending")
                .orderByDesc(RiskTransactionRecord::getRiskScore)
                .orderByDesc(RiskTransactionRecord::getCreatedAt);
        
        return page(page, wrapper);
    }

    @Override
    public TransactionStatisticsDTO getRiskStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("统计交易风险数据，timeRange: {} - {}", startTime, endTime);
        
        try {
            // 1. 查询所有风险记录
            LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
            wrapper.between(RiskTransactionRecord::getCreatedAt, startTime, endTime);
            
            List<RiskTransactionRecord> records = list(wrapper);
            
            // 2. 统计数据
            long highRiskCount = records.stream()
                    .filter(r -> "high".equals(r.getRiskLevel()) || "critical".equals(r.getRiskLevel()))
                    .count();
            
            long mediumRiskCount = records.stream()
                    .filter(r -> "medium".equals(r.getRiskLevel()))
                    .count();
            
            long lowRiskCount = records.stream()
                    .filter(r -> "low".equals(r.getRiskLevel()))
                    .count();
            
            long fakeTransactionCount = records.stream()
                    .filter(r -> "fraud".equals(r.getRiskType()))
                    .count();
            
            long pendingCount = records.stream()
                    .filter(r -> "pending".equals(r.getStatus()))
                    .count();
            
            long processingCount = records.stream()
                    .filter(r -> "processing".equals(r.getStatus()))
                    .count();
            
            long resolvedCount = records.stream()
                    .filter(r -> "resolved".equals(r.getStatus()))
                    .count();
            
            long ignoredCount = records.stream()
                    .filter(r -> "ignored".equals(r.getStatus()))
                    .count();
            
            BigDecimal averageRiskScore = records.stream()
                    .map(RiskTransactionRecord::getRiskScore)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(records.size()), 2, BigDecimal.ROUND_HALF_UP);
            
            return TransactionStatisticsDTO.builder()
                    .totalTransactions((long) records.size())
                    .highRiskCount(highRiskCount)
                    .mediumRiskCount(mediumRiskCount)
                    .lowRiskCount(lowRiskCount)
                    .fakeTransactionCount(fakeTransactionCount)
                    .pendingCount(pendingCount)
                    .processingCount(processingCount)
                    .resolvedCount(resolvedCount)
                    .ignoredCount(ignoredCount)
                    .averageRiskScore(averageRiskScore)
                    .build();
                    
        } catch (Exception e) {
            log.error("统计交易风险数据失败", e);
            throw new BusinessException("统计交易风险数据失败：" + e.getMessage());
        }
    }

    @Override
    public Map<String, Long> countByRiskLevel(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("按风险等级统计，timeRange: {} - {}", startTime, endTime);
        
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskTransactionRecord::getCreatedAt, startTime, endTime);
        
        List<RiskTransactionRecord> records = list(wrapper);
        
        return records.stream()
                .collect(Collectors.groupingBy(
                        RiskTransactionRecord::getRiskLevel,
                        Collectors.counting()
                ));
    }

    @Override
    public Map<String, Long> countByRiskType(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("按风险类型统计，timeRange: {} - {}", startTime, endTime);
        
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskTransactionRecord::getCreatedAt, startTime, endTime);
        
        List<RiskTransactionRecord> records = list(wrapper);
        
        return records.stream()
                .collect(Collectors.groupingBy(
                        RiskTransactionRecord::getRiskType,
                        Collectors.counting()
                ));
    }

    @Override
    public List<Map<String, Object>> getTopRiskUsers(int limit, LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("获取 Top 风险用户，limit: {}, timeRange: {} - {}", limit, startTime, endTime);
        
        // TODO: 需要实现复杂的 SQL 查询来统计用户风险评分
        // 这里返回简化版本
        
        return List.of();
    }

    @Override
    public List<Map<String, Object>> getTopRiskMerchants(int limit, LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("获取 Top 风险商家，limit: {}, timeRange: {} - {}", limit, startTime, endTime);
        
        // TODO: 需要实现复杂的 SQL 查询来统计商家风险评分
        // 这里返回简化版本
        
        return List.of();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Integer createTransactionWarning(String transactionId, String riskLevel, String riskType, String description) {
        try {
            log.info("创建交易预警，transactionId: {}, riskLevel: {}, riskType: {}", transactionId, riskLevel, riskType);
            
            // TODO: 创建预警记录（需要 RiskTransactionWarning 实体）
            
            return null;
        } catch (Exception e) {
            log.error("创建交易预警失败", e);
            throw new BusinessException("创建交易预警失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchHandleRisks(List<Integer> ids, String status, Integer handlerId, String handleResult) {
        try {
            log.info("批量处理风险记录，ids: {}, status: {}, handlerId: {}", ids, status, handlerId);
            
            if (ids == null || ids.isEmpty()) {
                throw new BusinessException("风险记录 ID 列表不能为空");
            }
            
            int count = 0;
            for (Integer id : ids) {
                try {
                    updateRiskStatus(id, status, handlerId, handleResult);
                    count++;
                } catch (Exception e) {
                    log.error("批量处理风险记录失败，id: {}", id, e);
                }
            }
            
            log.info("批量处理风险记录完成，成功处理：{} 条", count);
            return count;
            
        } catch (Exception e) {
            log.error("批量处理风险记录失败", e);
            throw new BusinessException("批量处理风险记录失败：" + e.getMessage());
        }
    }

    // ==================== 私有辅助方法 ====================

    /**
     * 计算风险评分
     */
    private int calculateRiskScore(boolean isFakeTransaction, boolean isMaliciousOrder, 
                                   TransactionRiskDTO brushOrderResult, BigDecimal amount) {
        int score = 0;
        
        // 虚假交易权重：40 分
        if (isFakeTransaction) {
            score += 40;
        }
        
        // 恶意下单权重：30 分
        if (isMaliciousOrder) {
            score += 30;
        }
        
        // 刷单检测权重：30 分
        if (brushOrderResult != null && brushOrderResult.getRiskScore() != null) {
            score += brushOrderResult.getRiskScore() * 0.3;
        }
        
        // 金额过大额外加分
        if (amount != null && amount.compareTo(new BigDecimal("1000")) > 0) {
            score += 10;
        }
        
        return Math.min(score, 100);
    }

    /**
     * 确定风险等级
     */
    private String determineRiskLevel(int riskScore) {
        if (riskScore >= 80) {
            return "critical";
        } else if (riskScore >= 60) {
            return "high";
        } else if (riskScore >= 40) {
            return "medium";
        } else {
            return "low";
        }
    }

    /**
     * 确定风险类型
     */
    private String determineRiskType(boolean isFakeTransaction, boolean isMaliciousOrder, 
                                     TransactionRiskDTO brushOrderResult) {
        if (isFakeTransaction) {
            return "fraud";
        } else if (isMaliciousOrder) {
            return "malicious_order";
        } else if (brushOrderResult != null && "brush_order".equals(brushOrderResult.getRiskType())) {
            return "brush_order";
        } else {
            return "abnormal_transaction";
        }
    }

    /**
     * 构建风险描述
     */
    private String buildRiskDescription(boolean isFakeTransaction, boolean isMaliciousOrder, 
                                        TransactionRiskDTO brushOrderResult) {
        StringBuilder description = new StringBuilder("风险检测详情：");
        
        if (isFakeTransaction) {
            description.append("【疑似虚假交易】");
        }
        
        if (isMaliciousOrder) {
            description.append("【疑似恶意下单】");
        }
        
        if (brushOrderResult != null && StrUtil.isNotBlank(brushOrderResult.getRiskDescription())) {
            description.append("【").append(brushOrderResult.getRiskDescription()).append("】");
        }
        
        return description.toString();
    }

    /**
     * 构建证据数据
     */
    private String buildEvidence(boolean isFakeTransaction, boolean isMaliciousOrder, 
                                 TransactionRiskDTO brushOrderResult) {
        Map<String, Object> evidence = new HashMap<>();
        evidence.put("isFakeTransaction", isFakeTransaction);
        evidence.put("isMaliciousOrder", isMaliciousOrder);
        evidence.put("brushOrderDetected", brushOrderResult != null && 
                "brush_order".equals(brushOrderResult.getRiskType()));
        
        return com.alibaba.fastjson.JSON.toJSONString(evidence);
    }
}
