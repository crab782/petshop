package com.petshop.service.impl.risk;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.risk.QualificationAuditDTO;
import com.petshop.dto.risk.QualificationStatisticsDTO;
import com.petshop.entity.risk.RiskQualificationRecord;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.risk.RiskQualificationRecordMapper;
import com.petshop.service.risk.RiskQualificationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 资质风控 Service 实现类
 * 负责资质审核、到期提醒、虚假资质检测等功能的实现
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Slf4j
@Service
public class RiskQualificationServiceImpl extends ServiceImpl<RiskQualificationRecordMapper, RiskQualificationRecord>
        implements RiskQualificationService {

    @Autowired
    private RiskQualificationRecordMapper riskQualificationRecordMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean auditQualification(Integer qualificationId, Integer auditorId, String status, String opinion) {
        try {
            log.info("审核资质，qualificationId: {}, auditorId: {}, status: {}", qualificationId, auditorId, status);
            
            RiskQualificationRecord record = getById(qualificationId);
            if (record == null) {
                log.error("资质记录不存在，qualificationId: {}", qualificationId);
                throw new BusinessException("资质记录不存在");
            }
            
            // 更新资质状态
            record.setStatus(status);
            if ("approved".equals(status)) {
                record.setVerified(true);
                record.setVerifiedAt(LocalDateTime.now());
                record.setVerifiedBy(auditorId);
            }
            
            boolean success = updateById(record);
            if (success) {
                log.info("资质审核完成，qualificationId: {}, status: {}", qualificationId, status);
            }
            return success;
            
        } catch (Exception e) {
            log.error("资质审核失败，qualificationId: {}", qualificationId, e);
            throw new BusinessException("资质审核失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchAuditQualifications(List<Integer> ids, Integer auditorId, String status, String opinion) {
        try {
            log.info("批量审核资质，ids: {}, auditorId: {}, status: {}", ids, auditorId, status);
            
            if (ids == null || ids.isEmpty()) {
                throw new BusinessException("资质 ID 列表不能为空");
            }
            
            int count = 0;
            for (Integer id : ids) {
                try {
                    auditQualification(id, auditorId, status, opinion);
                    count++;
                } catch (Exception e) {
                    log.error("批量审核失败，id: {}", id, e);
                }
            }
            
            log.info("批量审核资质完成，成功：{} 条", count);
            return count;
            
        } catch (Exception e) {
            log.error("批量审核资质失败", e);
            throw new BusinessException("批量审核资质失败：" + e.getMessage());
        }
    }

    @Override
    public Page<RiskQualificationRecord> getPendingAudits(Page<RiskQualificationRecord> page, String entityType) {
        log.debug("查询待审核资质列表，entityType: {}", entityType);
        
        LambdaQueryWrapper<RiskQualificationRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskQualificationRecord::getStatus, "pending");
        
        if (StrUtil.isNotBlank(entityType)) {
            wrapper.eq(RiskQualificationRecord::getEntityType, entityType);
        }
        
        wrapper.orderByAsc(RiskQualificationRecord::getCreatedAt);
        
        return page(page, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int checkExpiringQualifications(int days) {
        try {
            log.info("检查即将到期的资质，days: {}", days);
            
            List<RiskQualificationRecord> expiringQualifications = getExpiringQualifications(days);
            int reminderCount = 0;
            
            for (RiskQualificationRecord qualification : expiringQualifications) {
                // 创建到期提醒记录
                createExpiryReminder(
                    qualification.getId(),
                    qualification.getExpiryDate(),
                    days
                );
                reminderCount++;
            }
            
            log.info("资质到期检查完成，提醒数量：{}", reminderCount);
            return reminderCount;
            
        } catch (Exception e) {
            log.error("检查即将到期的资质失败", e);
            throw new BusinessException("检查即将到期的资质失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Integer createExpiryReminder(Integer qualificationId, LocalDate expiryDate, int reminderDays) {
        try {
            log.info("创建到期提醒，qualificationId: {}, expiryDate: {}, reminderDays: {}", 
                    qualificationId, expiryDate, reminderDays);
            
            // TODO: 创建 RiskQualificationExpiry 记录
            
            return null;
        } catch (Exception e) {
            log.error("创建到期提醒失败", e);
            throw new BusinessException("创建到期提醒失败：" + e.getMessage());
        }
    }

    @Override
    public List<RiskQualificationRecord> getExpiringQualifications(int days) {
        log.debug("查询即将到期的资质，days: {}", days);
        
        LocalDate today = LocalDate.now();
        LocalDate futureDate = today.plusDays(days);
        
        LambdaQueryWrapper<RiskQualificationRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskQualificationRecord::getExpiryDate, today, futureDate)
                .eq(RiskQualificationRecord::getStatus, "approved");
        
        return list(wrapper);
    }

    @Override
    public QualificationAuditDTO detectFakeQualification(Integer qualificationId) {
        log.info("检测虚假资质，qualificationId: {}", qualificationId);
        
        RiskQualificationRecord record = getById(qualificationId);
        if (record == null) {
            throw new BusinessException("资质记录不存在");
        }
        
        // 1. 检查资质是否已过期
        if (record.getExpiryDate() != null && record.getExpiryDate().isBefore(LocalDate.now())) {
            return QualificationAuditDTO.builder()
                    .isFake(true)
                    .fakeType("expired")
                    .confidenceScore(100)
                    .detectionMethod("automatic")
                    .build();
        }
        
        // 2. 检查资质编号格式
        // TODO: 验证资质编号格式
        
        // 3. 检查发证机构是否合法
        // TODO: 验证发证机构
        
        // 4. OCR 识别验证（如果有图片）
        // TODO: OCR 识别
        
        // 5. 与官方数据库比对
        // TODO: 官方验证
        
        return QualificationAuditDTO.builder()
                .isFake(false)
                .confidenceScore(0)
                .detectionMethod("automatic")
                .build();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean recordFakeQualification(Integer qualificationId, String fakeType, String detectionMethod, String evidence) {
        try {
            log.info("记录虚假资质，qualificationId: {}, fakeType: {}, detectionMethod: {}", 
                    qualificationId, fakeType, detectionMethod);
            
            // TODO: 创建 RiskFakeQualification 记录
            
            // 更新资质状态为 revoked
            updateQualificationStatus(qualificationId, "revoked");
            
            return true;
        } catch (Exception e) {
            log.error("记录虚假资质失败", e);
            throw new BusinessException("记录虚假资质失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean handleFakeQualification(Integer id, Integer handlerId, String penaltyType, BigDecimal penaltyAmount) {
        try {
            log.info("处理虚假资质，id: {}, handlerId: {}, penaltyType: {}, penaltyAmount: {}", 
                    id, handlerId, penaltyType, penaltyAmount);
            
            // TODO: 更新 RiskFakeQualification 记录
            
            return true;
        } catch (Exception e) {
            log.error("处理虚假资质失败", e);
            throw new BusinessException("处理虚假资质失败：" + e.getMessage());
        }
    }

    @Override
    public Page<?> getFakeQualifications(Page<?> page, String fakeType, String status) {
        log.debug("查询虚假资质列表，fakeType: {}, status: {}", fakeType, status);
        
        // TODO: 查询 RiskFakeQualification
        
        return page;
    }

    @Override
    public QualificationStatisticsDTO getQualificationStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("统计资质数据，timeRange: {} - {}", startTime, endTime);
        
        try {
            LambdaQueryWrapper<RiskQualificationRecord> wrapper = new LambdaQueryWrapper<>();
            wrapper.between(RiskQualificationRecord::getCreatedAt, startTime, endTime);
            
            List<RiskQualificationRecord> records = list(wrapper);
            
            long pendingCount = records.stream()
                    .filter(r -> "pending".equals(r.getStatus()))
                    .count();
            
            long approvedCount = records.stream()
                    .filter(r -> "approved".equals(r.getStatus()))
                    .count();
            
            long rejectedCount = records.stream()
                    .filter(r -> "rejected".equals(r.getStatus()))
                    .count();
            
            long expiredCount = records.stream()
                    .filter(r -> "expired".equals(r.getStatus()))
                    .count();
            
            long revokedCount = records.stream()
                    .filter(r -> "revoked".equals(r.getStatus()))
                    .count();
            
            long merchantQualifications = records.stream()
                    .filter(r -> "merchant".equals(r.getEntityType()))
                    .count();
            
            long productQualifications = records.stream()
                    .filter(r -> "product".equals(r.getEntityType()))
                    .count();
            
            long serviceQualifications = records.stream()
                    .filter(r -> "service".equals(r.getEntityType()))
                    .count();
            
            long businessLicenseCount = records.stream()
                    .filter(r -> "business_license".equals(r.getQualificationType()))
                    .count();
            
            long healthCertificateCount = records.stream()
                    .filter(r -> "health_certificate".equals(r.getQualificationType()))
                    .count();
            
            long professionalCertCount = records.stream()
                    .filter(r -> "professional_cert".equals(r.getQualificationType()))
                    .count();
            
            long brandAuthCount = records.stream()
                    .filter(r -> "brand_auth".equals(r.getQualificationType()))
                    .count();
            
            long qualityCertCount = records.stream()
                    .filter(r -> "quality_cert".equals(r.getQualificationType()))
                    .count();
            
            long expiringCount = getExpiringQualifications(30).size();
            
            BigDecimal approvalRate = (approvedCount + rejectedCount) == 0 ? BigDecimal.ZERO :
                    new BigDecimal(approvedCount).divide(
                            new BigDecimal(approvedCount + rejectedCount), 4, BigDecimal.ROUND_HALF_UP)
                            .multiply(new BigDecimal("100"));
            
            long verifiedCount = records.stream()
                    .filter(RiskQualificationRecord::getVerified)
                    .count();
            
            BigDecimal verificationRate = records.isEmpty() ? BigDecimal.ZERO :
                    new BigDecimal(verifiedCount).divide(new BigDecimal(records.size()), 4, BigDecimal.ROUND_HALF_UP)
                            .multiply(new BigDecimal("100"));
            
            return QualificationStatisticsDTO.builder()
                    .totalQualifications((long) records.size())
                    .pendingCount(pendingCount)
                    .approvedCount(approvedCount)
                    .rejectedCount(rejectedCount)
                    .expiredCount(expiredCount)
                    .revokedCount(revokedCount)
                    .merchantQualifications(merchantQualifications)
                    .productQualifications(productQualifications)
                    .serviceQualifications(serviceQualifications)
                    .businessLicenseCount(businessLicenseCount)
                    .healthCertificateCount(healthCertificateCount)
                    .professionalCertCount(professionalCertCount)
                    .brandAuthCount(brandAuthCount)
                    .qualityCertCount(qualityCertCount)
                    .expiringCount(expiringCount)
                    .approvalRate(approvalRate)
                    .verificationRate(verificationRate)
                    .build();
                    
        } catch (Exception e) {
            log.error("统计资质数据失败", e);
            throw new BusinessException("统计资质数据失败：" + e.getMessage());
        }
    }

    @Override
    public Map<String, Long> countByEntityType(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("按实体类型统计，timeRange: {} - {}", startTime, endTime);
        
        LambdaQueryWrapper<RiskQualificationRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskQualificationRecord::getCreatedAt, startTime, endTime);
        
        List<RiskQualificationRecord> records = list(wrapper);
        
        return records.stream()
                .collect(Collectors.groupingBy(
                        RiskQualificationRecord::getEntityType,
                        Collectors.counting()
                ));
    }

    @Override
    public Map<String, Long> countByQualificationType(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("按资质类型统计，timeRange: {} - {}", startTime, endTime);
        
        LambdaQueryWrapper<RiskQualificationRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskQualificationRecord::getCreatedAt, startTime, endTime);
        
        List<RiskQualificationRecord> records = list(wrapper);
        
        return records.stream()
                .collect(Collectors.groupingBy(
                        RiskQualificationRecord::getQualificationType,
                        Collectors.counting()
                ));
    }

    @Override
    public Map<String, Long> countByStatus(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("按状态统计，timeRange: {} - {}", startTime, endTime);
        
        LambdaQueryWrapper<RiskQualificationRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskQualificationRecord::getCreatedAt, startTime, endTime);
        
        List<RiskQualificationRecord> records = list(wrapper);
        
        return records.stream()
                .collect(Collectors.groupingBy(
                        RiskQualificationRecord::getStatus,
                        Collectors.counting()
                ));
    }

    @Override
    public Page<?> getAuditLogs(Page<?> page, Integer qualificationId) {
        log.debug("查询资质审核日志，qualificationId: {}", qualificationId);
        
        // TODO: 查询 RiskQualificationAudit
        
        return page;
    }

    @Override
    public boolean validateQualification(Integer qualificationId) {
        log.info("验证资质有效性，qualificationId: {}", qualificationId);
        
        RiskQualificationRecord record = getById(qualificationId);
        if (record == null) {
            return false;
        }
        
        // 1. 检查状态是否为 approved
        if (!"approved".equals(record.getStatus())) {
            return false;
        }
        
        // 2. 检查是否已验证
        if (!Boolean.TRUE.equals(record.getVerified())) {
            return false;
        }
        
        // 3. 检查是否已过期
        if (record.getExpiryDate() != null && record.getExpiryDate().isBefore(LocalDate.now())) {
            return false;
        }
        
        // 4. 检查是否被撤销
        if ("revoked".equals(record.getStatus())) {
            return false;
        }
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateQualificationStatus(Integer qualificationId, String status) {
        try {
            log.info("更新资质状态，qualificationId: {}, status: {}", qualificationId, status);
            
            RiskQualificationRecord record = getById(qualificationId);
            if (record == null) {
                log.error("资质记录不存在，qualificationId: {}", qualificationId);
                throw new BusinessException("资质记录不存在");
            }
            
            record.setStatus(status);
            boolean success = updateById(record);
            
            if (success) {
                log.info("资质状态更新成功，qualificationId: {}, newStatus: {}", qualificationId, status);
            }
            return success;
            
        } catch (Exception e) {
            log.error("更新资质状态失败", e);
            throw new BusinessException("更新资质状态失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean revokeQualification(Integer qualificationId, String reason, Integer operatorId) {
        try {
            log.info("撤销资质，qualificationId: {}, reason: {}, operatorId: {}", qualificationId, reason, operatorId);
            
            RiskQualificationRecord record = getById(qualificationId);
            if (record == null) {
                throw new BusinessException("资质记录不存在");
            }
            
            record.setStatus("revoked");
            record.setVerified(false);
            
            boolean success = updateById(record);
            if (success) {
                log.info("资质撤销成功，qualificationId: {}", qualificationId);
            }
            return success;
            
        } catch (Exception e) {
            log.error("撤销资质失败", e);
            throw new BusinessException("撤销资质失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean renewQualification(Integer qualificationId, LocalDate newExpiryDate, Integer operatorId) {
        try {
            log.info("续期资质，qualificationId: {}, newExpiryDate: {}", qualificationId, newExpiryDate);
            
            RiskQualificationRecord record = getById(qualificationId);
            if (record == null) {
                throw new BusinessException("资质记录不存在");
            }
            
            record.setExpiryDate(newExpiryDate);
            record.setStatus("approved");
            record.setVerified(true);
            record.setVerifiedAt(LocalDateTime.now());
            record.setVerifiedBy(operatorId);
            
            boolean success = updateById(record);
            if (success) {
                log.info("资质续期成功，qualificationId: {}, newExpiryDate: {}", qualificationId, newExpiryDate);
            }
            return success;
            
        } catch (Exception e) {
            log.error("续期资质失败", e);
            throw new BusinessException("续期资质失败：" + e.getMessage());
        }
    }

    @Override
    public String exportQualifications() {
        log.info("导出资质列表");
        
        List<RiskQualificationRecord> records = list();
        StringBuilder csv = new StringBuilder();
        
        csv.append("ID，实体类型，实体 ID，资质类型，资质名称，资质编号，发证机构，发证日期，到期日期，状态，是否验证\n");
        
        for (RiskQualificationRecord record : records) {
            csv.append(record.getId()).append(",")
                    .append(record.getEntityType()).append(",")
                    .append(record.getEntityId()).append(",")
                    .append(record.getQualificationType()).append(",")
                    .append(record.getQualificationName()).append(",")
                    .append(record.getQualificationNumber()).append(",")
                    .append(record.getIssuer()).append(",")
                    .append(record.getIssueDate()).append(",")
                    .append(record.getExpiryDate()).append(",")
                    .append(record.getStatus()).append(",")
                    .append(record.getVerified()).append("\n");
        }
        
        return csv.toString();
    }

    @Override
    public Map<String, Object> getFakeQualificationStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("获取虚假资质统计，timeRange: {} - {}", startTime, endTime);
        
        Map<String, Object> stats = new HashMap<>();
        
        // TODO: 查询 RiskFakeQualification 统计数据
        
        return stats;
    }
}
