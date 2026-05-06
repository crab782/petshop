package com.petshop.merchant.lifecycle.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.merchant.lifecycle.dto.MerchantQualificationDTO;
import com.petshop.merchant.lifecycle.dto.MerchantQualificationRequest;
import com.petshop.merchant.lifecycle.dto.QualificationReviewRequest;
import com.petshop.merchant.lifecycle.entity.MerchantQualification;
import com.petshop.merchant.lifecycle.mapper.MerchantQualificationMapper;
import com.petshop.merchant.lifecycle.service.MerchantQualificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 商户资质服务实现类
 * 
 * 实现商户资质管理的核心业务逻辑，包括资质上传、OCR识别、审核流程等。
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MerchantQualificationServiceImpl extends ServiceImpl<MerchantQualificationMapper, MerchantQualification>
        implements MerchantQualificationService {

    private static final String STATUS_PENDING = "pending";
    private static final String STATUS_SUBMITTED = "submitted";
    private static final String STATUS_REVIEWING = "reviewing";
    private static final String STATUS_APPROVED = "approved";
    private static final String STATUS_REJECTED = "rejected";
    private static final String STATUS_EXPIRED = "expired";

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantQualificationDTO uploadQualification(Long merchantId, String fileUrl, String qualificationType) {
        log.info("上传资质文件: merchantId={}, qualificationType={}, fileUrl={}", merchantId, qualificationType, fileUrl);

        MerchantQualification qualification = new MerchantQualification();
        qualification.setMerchantId(merchantId);
        qualification.setQualificationType(qualificationType);
        qualification.setQualificationName(getQualificationName(qualificationType));
        qualification.setFileUrl(fileUrl);
        qualification.setStatus(STATUS_PENDING);

        save(qualification);

        return convertToDTO(qualification);
    }

    @Override
    public String ocrRecognition(Long qualificationId) {
        log.info("执行OCR识别: qualificationId={}", qualificationId);

        MerchantQualification qualification = getById(qualificationId);
        if (qualification == null) {
            throw new ResourceNotFoundException("资质信息不存在");
        }

        // 模拟OCR识别结果
        Map<String, String> ocrResult = new HashMap<>();
        ocrResult.put("qualification_type", qualification.getQualificationType());
        ocrResult.put("recognized_at", LocalDateTime.now().toString());
        ocrResult.put("status", "success");

        String ocrData = convertToJson(ocrResult);
        qualification.setOcrData(ocrData);
        updateById(qualification);

        log.info("OCR识别完成: qualificationId={}", qualificationId);
        return ocrData;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantQualificationDTO submitQualification(MerchantQualificationRequest request) {
        log.info("提交资质审核: merchantId={}, qualificationType={}", request.getMerchantId(), request.getQualificationType());

        // 检查是否已存在相同类型的资质
        MerchantQualification existing = getBaseMapper().selectApprovedQualification(
                request.getMerchantId(), request.getQualificationType());

        MerchantQualification qualification;
        if (existing != null) {
            // 更新现有资质
            qualification = existing;
        } else {
            // 创建新资质
            qualification = new MerchantQualification();
            qualification.setMerchantId(request.getMerchantId());
            qualification.setQualificationType(request.getQualificationType());
            qualification.setQualificationName(request.getQualificationName());
        }

        qualification.setFileUrl(request.getFileUrl());
        qualification.setIssueDate(request.getIssueDate());
        qualification.setExpiryDate(request.getExpiryDate());
        qualification.setStatus(STATUS_SUBMITTED);

        if (request.getOcrData() != null) {
            qualification.setOcrData(request.getOcrData());
        }

        saveOrUpdate(qualification);

        return convertToDTO(qualification);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantQualificationDTO reviewQualification(QualificationReviewRequest request) {
        log.info("审核资质: id={}, reviewResult={}", request.getId(), request.getReviewResult());

        MerchantQualification qualification = getById(request.getId());
        if (qualification == null) {
            throw new ResourceNotFoundException("资质信息不存在");
        }

        if (!STATUS_SUBMITTED.equals(qualification.getStatus())) {
            throw new BadRequestException("只能审核已提交状态的资质");
        }

        boolean approved = "approved".equalsIgnoreCase(request.getReviewResult());

        qualification.setStatus(approved ? STATUS_APPROVED : STATUS_REJECTED);
        qualification.setReviewComment(request.getReviewComment());
        qualification.setReviewTime(LocalDateTime.now());
        qualification.setReviewerId(request.getReviewerId());

        updateById(qualification);

        log.info("资质审核完成: id={}, status={}", request.getId(), qualification.getStatus());
        return convertToDTO(qualification);
    }

    @Override
    public List<MerchantQualificationDTO> getQualificationList(Long merchantId, String status) {
        log.info("获取资质列表: merchantId={}, status={}", merchantId, status);

        List<MerchantQualification> qualifications;
        if (status != null && !status.isEmpty()) {
            qualifications = getBaseMapper().selectByMerchantIdAndStatus(merchantId, status);
        } else {
            qualifications = getBaseMapper().selectByMerchantId(merchantId);
        }

        return qualifications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<MerchantQualificationDTO> getExpiringQualifications(Integer days) {
        log.info("获取即将到期的资质: days={}", days);

        List<MerchantQualification> qualifications = getBaseMapper().selectExpiringQualifications(days);

        return qualifications.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public MerchantQualificationDTO getQualificationById(Long id) {
        MerchantQualification qualification = getById(id);
        if (qualification == null) {
            throw new ResourceNotFoundException("资质信息不存在");
        }
        return convertToDTO(qualification);
    }

    @Override
    public MerchantQualificationDTO getApprovedQualification(Long merchantId, String qualificationType) {
        MerchantQualification qualification = getBaseMapper().selectApprovedQualification(merchantId, qualificationType);
        if (qualification == null) {
            return null;
        }
        return convertToDTO(qualification);
    }

    /**
     * 将实体转换为DTO
     */
    private MerchantQualificationDTO convertToDTO(MerchantQualification qualification) {
        MerchantQualificationDTO dto = new MerchantQualificationDTO();
        BeanUtils.copyProperties(qualification, dto);

        // 设置状态描述
        dto.setStatusDescription(getStatusDescription(qualification.getStatus()));

        // 计算剩余天数
        if (qualification.getExpiryDate() != null && STATUS_APPROVED.equals(qualification.getStatus())) {
            long days = ChronoUnit.DAYS.between(LocalDate.now(), qualification.getExpiryDate());
            dto.setRemainingDays(days);
        }

        return dto;
    }

    /**
     * 根据资质类型获取资质名称
     */
    private String getQualificationName(String qualificationType) {
        Map<String, String> nameMap = new HashMap<>();
        nameMap.put("business_license", "营业执照");
        nameMap.put("food_license", "食品经营许可证");
        nameMap.put("animal_quarantine", "动物检疫合格证");
        nameMap.put("veterinary_license", "兽药经营许可证");
        nameMap.put("pet_service", "宠物服务经营许可证");

        return nameMap.getOrDefault(qualificationType, qualificationType);
    }

    /**
     * 获取状态描述
     */
    private String getStatusDescription(String status) {
        Map<String, String> descMap = new HashMap<>();
        descMap.put(STATUS_PENDING, "待提交");
        descMap.put(STATUS_SUBMITTED, "已提交");
        descMap.put(STATUS_REVIEWING, "审核中");
        descMap.put(STATUS_APPROVED, "已通过");
        descMap.put(STATUS_REJECTED, "已拒绝");
        descMap.put(STATUS_EXPIRED, "已过期");

        return descMap.getOrDefault(status, status);
    }

    /**
     * 将Map转换为JSON字符串
     */
    private String convertToJson(Map<String, String> map) {
        StringBuilder json = new StringBuilder("{");
        for (Map.Entry<String, String> entry : map.entrySet()) {
            if (json.length() > 1) {
                json.append(",");
            }
            json.append("\"").append(entry.getKey()).append("\":\"").append(entry.getValue()).append("\"");
        }
        json.append("}");
        return json.toString();
    }
}
