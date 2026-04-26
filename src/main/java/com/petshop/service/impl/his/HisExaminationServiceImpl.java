package com.petshop.service.impl.his;

import com.petshop.entity.his.*;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.his.*;
import com.petshop.service.his.HisExaminationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

/**
 * HIS 检查检验服务实现类
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class HisExaminationServiceImpl implements HisExaminationService {

    private final HisExaminationItemMapper examinationItemMapper;
    private final HisExaminationApplicationMapper applicationMapper;
    private final HisExaminationResultMapper resultMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisExaminationItem createExaminationItem(HisExaminationItem item, Long currentUserId) {
        item.setItemCode(generateItemCode(item.getMerchantId()));
        item.setStatus("enabled");
        item.setCreatedBy(currentUserId);
        item.setCreatedAt(LocalDateTime.now());
        
        examinationItemMapper.insert(item);
        log.info("创建检查项目成功，ID: {}", item.getId());
        return item;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisExaminationItem updateExaminationItem(Long id, HisExaminationItem item, Long currentUserId) {
        HisExaminationItem existing = examinationItemMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("检查项目不存在");
        }

        BeanUtils.copyProperties(item, existing, "id", "itemCode", "createdAt", "createdBy");
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(currentUserId);

        examinationItemMapper.updateById(existing);
        log.info("更新检查项目成功，ID: {}", id);
        return existing;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteExaminationItem(Long id) {
        examinationItemMapper.deleteById(id);
        log.info("删除检查项目成功，ID: {}", id);
    }

    @Override
    public List<HisExaminationItem> getExaminationItems(Long merchantId, String category) {
        com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<HisExaminationItem> wrapper = 
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<>();
        wrapper.eq(HisExaminationItem::getMerchantId, merchantId);
        if (category != null && !category.isEmpty()) {
            wrapper.eq(HisExaminationItem::getItemCategory, category);
        }
        wrapper.eq(HisExaminationItem::getStatus, "enabled");
        wrapper.orderByAsc(HisExaminationItem::getSortOrder);
        return examinationItemMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisExaminationApplication createExaminationApplication(HisExaminationApplication application, Long currentUserId) {
        String applicationNumber = generateApplicationNumber(application.getMerchantId());
        application.setApplicationNumber(applicationNumber);
        application.setApplicationStatus("pending");
        application.setCreatedBy(currentUserId);
        application.setCreatedAt(LocalDateTime.now());
        
        applicationMapper.insert(application);
        log.info("创建检查申请成功，申请单号：{}", applicationNumber);
        return application;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisExaminationApplication updateExaminationApplication(Long id, HisExaminationApplication application, Long currentUserId) {
        HisExaminationApplication existing = applicationMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("检查申请不存在");
        }

        BeanUtils.copyProperties(application, existing, "id", "applicationNumber", "createdAt", "createdBy");
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(currentUserId);

        applicationMapper.updateById(existing);
        log.info("更新检查申请成功，ID: {}", id);
        return existing;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void cancelExaminationApplication(Long id, Long currentUserId) {
        HisExaminationApplication application = applicationMapper.selectById(id);
        if (application == null) {
            throw new BusinessException("检查申请不存在");
        }

        application.setApplicationStatus("cancelled");
        application.setUpdatedAt(LocalDateTime.now());
        application.setUpdatedBy(currentUserId);

        applicationMapper.updateById(application);
        log.info("取消检查申请成功，ID: {}", id);
    }

    @Override
    public List<HisExaminationApplication> getExaminationApplications(Long medicalRecordId) {
        return applicationMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<HisExaminationApplication>()
                .eq(HisExaminationApplication::getMedicalRecordId, medicalRecordId)
                .orderByDesc(HisExaminationApplication::getCreatedAt)
        );
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void startExamination(Long applicationId, Long currentUserId) {
        HisExaminationApplication application = applicationMapper.selectById(applicationId);
        if (application == null) {
            throw new BusinessException("检查申请不存在");
        }

        application.setApplicationStatus("in_progress");
        application.setUpdatedAt(LocalDateTime.now());
        application.setUpdatedBy(currentUserId);

        applicationMapper.updateById(application);
        log.info("开始检查成功，申请 ID: {}", applicationId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeExamination(Long applicationId, Long currentUserId) {
        HisExaminationApplication application = applicationMapper.selectById(applicationId);
        if (application == null) {
            throw new BusinessException("检查申请不存在");
        }

        application.setApplicationStatus("completed");
        application.setUpdatedAt(LocalDateTime.now());
        application.setUpdatedBy(currentUserId);

        applicationMapper.updateById(application);
        log.info("完成检查成功，申请 ID: {}", applicationId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisExaminationResult submitExaminationResult(HisExaminationResult result, Long currentUserId) {
        result.setExaminationTime(LocalDateTime.now());
        result.setReviewStatus("pending");
        result.setCreatedBy(currentUserId);
        result.setCreatedAt(LocalDateTime.now());
        
        resultMapper.insert(result);
        log.info("提交检查结果成功，ID: {}", result.getId());
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void reviewExaminationResult(Long id, String status, String comment, Long reviewerId) {
        HisExaminationResult result = resultMapper.selectById(id);
        if (result == null) {
            throw new BusinessException("检查结果不存在");
        }

        result.setReviewStatus(status);
        result.setReviewerId(reviewerId);
        result.setReviewTime(LocalDateTime.now());
        result.setReviewComment(comment);
        result.setUpdatedAt(LocalDateTime.now());
        result.setUpdatedBy(reviewerId);

        resultMapper.updateById(result);
        log.info("审核检查结果成功，ID: {}, 状态：{}", id, status);
    }

    @Override
    public HisExaminationResult getExaminationResult(Long applicationId) {
        return resultMapper.selectByApplicationId(applicationId);
    }

    @Override
    public List<HisExaminationResult> getExaminationResults(Long medicalRecordId) {
        return resultMapper.selectByMedicalRecordId(medicalRecordId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void generateReport(Long resultId, Long currentUserId) {
        HisExaminationResult result = resultMapper.selectById(resultId);
        if (result == null) {
            throw new BusinessException("检查结果不存在");
        }

        result.setReportTime(LocalDateTime.now());
        result.setUpdatedAt(LocalDateTime.now());
        result.setUpdatedBy(currentUserId);

        resultMapper.updateById(result);
        log.info("生成检查报告成功，ID: {}", resultId);
    }

    /**
     * 生成检查项目编码
     */
    private String generateItemCode(Long merchantId) {
        return "EX" + merchantId + System.currentTimeMillis();
    }

    /**
     * 生成申请单号
     */
    private String generateApplicationNumber(Long merchantId) {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String uuid = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "EA" + merchantId + dateStr + uuid;
    }
}
