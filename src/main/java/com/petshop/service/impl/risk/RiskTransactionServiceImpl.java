package com.petshop.service.impl.risk;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.request.RiskTransactionQueryRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.dto.risk.TransactionRiskDTO;
import com.petshop.dto.risk.TransactionStatisticsDTO;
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
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
public class RiskTransactionServiceImpl extends ServiceImpl<RiskTransactionRecordMapper, RiskTransactionRecord>
        implements RiskTransactionService {

    @Autowired
    private RiskTransactionRecordMapper riskTransactionRecordMapper;

    @Override
    public PageResult<RiskTransactionRecord> getList(RiskTransactionQueryRequest request) {
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        if (request.getRiskLevel() != null) {
            wrapper.eq(RiskTransactionRecord::getRiskLevel, request.getRiskLevel());
        }
        if (request.getRiskType() != null) {
            wrapper.eq(RiskTransactionRecord::getRiskType, request.getRiskType());
        }
        if (request.getStatus() != null) {
            wrapper.eq(RiskTransactionRecord::getStatus, request.getStatus());
        }
        wrapper.orderByDesc(RiskTransactionRecord::getCreatedAt);
        Page<RiskTransactionRecord> page = page(new Page<>(request.getPage(), request.getSize()), wrapper);
        return PageResult.<RiskTransactionRecord>builder()
                .list(page.getRecords())
                .total(page.getTotal())
                .pageNum((int) page.getCurrent())
                .pageSize((int) page.getSize())
                .build();
    }

    @Override
    public RiskTransactionRecord getDetail(Long id) {
        return getById(id);
    }

    @Override
    public PageResult<RiskTransactionRecord> getBrushList(Integer page, Integer size, String detectStatus, String startTime, String endTime) {
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskTransactionRecord::getRiskType, "brush_order");
        if (detectStatus != null) {
            wrapper.eq(RiskTransactionRecord::getStatus, detectStatus);
        }
        if (startTime != null) {
            wrapper.ge(RiskTransactionRecord::getCreatedAt, LocalDateTime.parse(startTime));
        }
        if (endTime != null) {
            wrapper.le(RiskTransactionRecord::getCreatedAt, LocalDateTime.parse(endTime));
        }
        wrapper.orderByDesc(RiskTransactionRecord::getCreatedAt);
        Page<RiskTransactionRecord> resultPage = page(new Page<>(page, size), wrapper);
        return PageResult.<RiskTransactionRecord>builder()
                .list(resultPage.getRecords())
                .total(resultPage.getTotal())
                .pageNum((int) resultPage.getCurrent())
                .pageSize((int) resultPage.getSize())
                .build();
    }

    @Override
    public PageResult<RiskTransactionRecord> getMaliciousList(Integer page, Integer size, String maliciousType, String handleStatus) {
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskTransactionRecord::getRiskType, "malicious_order");
        if (handleStatus != null) {
            wrapper.eq(RiskTransactionRecord::getStatus, handleStatus);
        }
        wrapper.orderByDesc(RiskTransactionRecord::getCreatedAt);
        Page<RiskTransactionRecord> resultPage = page(new Page<>(page, size), wrapper);
        return PageResult.<RiskTransactionRecord>builder()
                .list(resultPage.getRecords())
                .total(resultPage.getTotal())
                .pageNum((int) resultPage.getCurrent())
                .pageSize((int) resultPage.getSize())
                .build();
    }

    @Override
    public PageResult<RiskTransactionRecord> getWarningList(Integer page, Integer size, String warningLevel, String warningType) {
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(RiskTransactionRecord::getCreatedAt);
        Page<RiskTransactionRecord> resultPage = page(new Page<>(page, size), wrapper);
        return PageResult.<RiskTransactionRecord>builder()
                .list(resultPage.getRecords())
                .total(resultPage.getTotal())
                .pageNum((int) resultPage.getCurrent())
                .pageSize((int) resultPage.getSize())
                .build();
    }

    @Override
    public Map<String, Object> getStatistics(String startTime, String endTime) {
        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        if (startTime != null) {
            wrapper.ge(RiskTransactionRecord::getCreatedAt, LocalDateTime.parse(startTime));
        }
        if (endTime != null) {
            wrapper.le(RiskTransactionRecord::getCreatedAt, LocalDateTime.parse(endTime));
        }
        List<RiskTransactionRecord> records = list(wrapper);

        Map<String, Object> statistics = new HashMap<>();
        statistics.put("total", records.size());

        long highRiskCount = records.stream().filter(r -> "high".equals(r.getRiskLevel())).count();
        long mediumRiskCount = records.stream().filter(r -> "medium".equals(r.getRiskLevel())).count();
        long lowRiskCount = records.stream().filter(r -> "low".equals(r.getRiskLevel())).count();
        long pendingCount = records.stream().filter(r -> "pending".equals(r.getStatus())).count();
        long resolvedCount = records.stream().filter(r -> "resolved".equals(r.getStatus())).count();
        statistics.put("highRiskCount", highRiskCount);
        statistics.put("mediumRiskCount", mediumRiskCount);
        statistics.put("lowRiskCount", lowRiskCount);
        statistics.put("pendingCount", pendingCount);
        statistics.put("resolvedCount", resolvedCount);
        return statistics;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TransactionRiskDTO detectTransactionRisk(String transactionId, Integer userId, Integer merchantId, BigDecimal amount) {
        log.info("开始检测交易风险，transactionId: {}, userId: {}, merchantId: {}, amount: {}",
                transactionId, userId, merchantId, amount);

        try {
            boolean isFakeTransaction = detectFakeTransaction(userId, merchantId,
                    LocalDateTime.now().minusDays(7), LocalDateTime.now());

            boolean isMaliciousOrder = detectMaliciousOrder(userId, 10, 60);

            TransactionRiskDTO brushOrderResult = detectBrushOrder(transactionId);

            int riskScore = calculateRiskScore(isFakeTransaction, isMaliciousOrder, brushOrderResult, amount);
            String riskLevel = determineRiskLevel(riskScore);
            String riskType = determineRiskType(isFakeTransaction, isMaliciousOrder, brushOrderResult);
            String description = buildRiskDescription(isFakeTransaction, isMaliciousOrder, brushOrderResult);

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

        LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskTransactionRecord::getUserId, userId)
                .eq(RiskTransactionRecord::getMerchantId, merchantId)
                .between(RiskTransactionRecord::getCreatedAt, startTime, endTime);

        long count = count(wrapper);

        if (count > 10) {
            log.warn("检测到疑似虚假交易，userId: {}, merchantId: {}, count: {}", userId, merchantId, count);
            return true;
        }

        return false;
    }

    @Override
    public boolean detectMaliciousOrder(Integer userId, int limit, int minutes) {
        log.debug("检测恶意下单，userId: {}, limit: {}, minutes: {}", userId, limit, minutes);

        LocalDateTime startTime = LocalDateTime.now().minusMinutes(minutes);

        return false;
    }

    @Override
    public TransactionRiskDTO detectBrushOrder(String orderId) {
        log.info("检测刷单行为，orderId: {}", orderId);

        int confidenceScore = 0;
        String detectionType = "behavior";
        String patternDescription = "正常交易";
        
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

        return TransactionRiskDTO.builder()
                .riskLevel("low")
                .riskScore(0)
                .riskType("none")
                .riskDescription("未检测到风险")
                .build();
    }

    @Override
    public void handleRisk(Long id, String handleType, String handleResult, String handleRemark, Long handlerId) {
        RiskTransactionRecord record = getById(id);
        if (record == null) {
            throw new BusinessException("风险记录不存在");
        }
        record.setStatus("resolved");
        record.setHandleResult(handleResult);
        updateById(record);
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
            LambdaQueryWrapper<RiskTransactionRecord> wrapper = new LambdaQueryWrapper<>();
            wrapper.between(RiskTransactionRecord::getCreatedAt, startTime, endTime);

            List<RiskTransactionRecord> records = list(wrapper);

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

        return List.of();
    }

    @Override
    public List<Map<String, Object>> getTopRiskMerchants(int limit, LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("获取 Top 风险商家，limit: {}, timeRange: {} - {}", limit, startTime, endTime);

        return List.of();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Integer createTransactionWarning(String transactionId, String riskLevel, String riskType, String description) {
        try {
            log.info("创建交易预警，transactionId: {}, riskLevel: {}, riskType: {}", transactionId, riskLevel, riskType);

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

    @Override
    public void batchHandleRisk(List<Long> ids, String handleType, String handleRemark) {
        for (Long id : ids) {
            handleRisk(id, handleType, handleRemark, "", 0L);
        }
    }

    private int calculateRiskScore(boolean isFakeTransaction, boolean isMaliciousOrder,
                                   TransactionRiskDTO brushOrderResult, BigDecimal amount) {
        int score = 0;

        if (isFakeTransaction) {
            score += 40;
        }

        if (isMaliciousOrder) {
            score += 30;
        }

        if (brushOrderResult != null && brushOrderResult.getRiskScore() != null) {
            score += brushOrderResult.getRiskScore() * 0.3;
        }

        if (amount != null && amount.compareTo(new BigDecimal("1000")) > 0) {
            score += 10;
        }

        return Math.min(score, 100);
    }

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
