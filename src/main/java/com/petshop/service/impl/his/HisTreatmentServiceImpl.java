package com.petshop.service.impl.his;

import com.petshop.dto.his.HisTreatmentFeeCalculateRequest;
import com.petshop.dto.his.HisTreatmentFeeCalculateResponse;
import com.petshop.dto.his.HisTreatmentPlanRequest;
import com.petshop.dto.his.HisTreatmentPlanResponse;
import com.petshop.dto.his.HisTreatmentRecordStatusUpdateRequest;
import com.petshop.entity.his.*;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.his.*;
import com.petshop.service.his.HisTreatmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * HIS 诊疗服务实现类
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class HisTreatmentServiceImpl implements HisTreatmentService {

    private final HisConsultationRecordMapper consultationMapper;
    private final HisDiagnosisResultMapper diagnosisMapper;
    private final HisTreatmentPlanMapper treatmentPlanMapper;
    private final HisTreatmentRecordMapper treatmentRecordMapper;
    private final HisPrescriptionMapper prescriptionMapper;
    private final HisPrescriptionItemMapper prescriptionItemMapper;
    private final HisTreatmentFeeMapper treatmentFeeMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisConsultationRecord createConsultationRecord(HisConsultationRecord record, Long currentUserId) {
        record.setStatus("pending");
        record.setConsultationTime(LocalDateTime.now());
        record.setCreatedBy(currentUserId);
        record.setCreatedAt(LocalDateTime.now());
        
        consultationMapper.insert(record);
        log.info("创建接诊记录成功，ID: {}", record.getId());
        return record;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisConsultationRecord updateConsultationRecord(Long id, HisConsultationRecord record, Long currentUserId) {
        HisConsultationRecord existing = consultationMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("接诊记录不存在");
        }

        BeanUtils.copyProperties(record, existing, "id", "createdAt", "createdBy");
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(currentUserId);

        consultationMapper.updateById(existing);
        log.info("更新接诊记录成功，ID: {}", id);
        return existing;
    }

    @Override
    public List<HisConsultationRecord> getConsultationRecords(Long medicalRecordId) {
        return consultationMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<HisConsultationRecord>()
                .eq(HisConsultationRecord::getMedicalRecordId, medicalRecordId)
                .orderByDesc(HisConsultationRecord::getCreatedAt)
        );
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeConsultation(Long id, Long currentUserId) {
        HisConsultationRecord record = consultationMapper.selectById(id);
        if (record == null) {
            throw new BusinessException("接诊记录不存在");
        }

        record.setStatus("completed");
        record.setUpdatedAt(LocalDateTime.now());
        record.setUpdatedBy(currentUserId);

        consultationMapper.updateById(record);
        log.info("完成接诊成功，ID: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisDiagnosisResult createDiagnosisResult(HisDiagnosisResult result, Long currentUserId) {
        result.setDiagnosisTime(LocalDateTime.now());
        result.setReviewStatus("pending");
        result.setCreatedBy(currentUserId);
        result.setCreatedAt(LocalDateTime.now());
        
        diagnosisMapper.insert(result);
        log.info("创建诊断结果成功，ID: {}", result.getId());
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisDiagnosisResult updateDiagnosisResult(Long id, HisDiagnosisResult result, Long currentUserId) {
        HisDiagnosisResult existing = diagnosisMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("诊断结果不存在");
        }

        BeanUtils.copyProperties(result, existing, "id", "createdAt", "createdBy");
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(currentUserId);

        diagnosisMapper.updateById(existing);
        log.info("更新诊断结果成功，ID: {}", id);
        return existing;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void reviewDiagnosisResult(Long id, String status, String comment, Long reviewerId) {
        HisDiagnosisResult result = diagnosisMapper.selectById(id);
        if (result == null) {
            throw new BusinessException("诊断结果不存在");
        }

        result.setReviewStatus(status);
        result.setReviewerId(reviewerId);
        result.setReviewTime(LocalDateTime.now());
        result.setReviewComment(comment);
        result.setUpdatedAt(LocalDateTime.now());

        diagnosisMapper.updateById(result);
        log.info("审核诊断结果成功，ID: {}, 状态：{}", id, status);
    }

    @Override
    public List<HisDiagnosisResult> getDiagnosisResults(Long medicalRecordId) {
        return diagnosisMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<HisDiagnosisResult>()
                .eq(HisDiagnosisResult::getMedicalRecordId, medicalRecordId)
                .orderByDesc(HisDiagnosisResult::getCreatedAt)
        );
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentPlan createTreatmentPlan(HisTreatmentPlan plan, Long currentUserId) {
        plan.setPlanTime(LocalDateTime.now());
        plan.setExecutionStatus("pending");
        plan.setReviewStatus("pending");
        plan.setCreatedBy(currentUserId);
        plan.setCreatedAt(LocalDateTime.now());
        
        treatmentPlanMapper.insert(plan);
        log.info("创建治疗方案成功，ID: {}", plan.getId());
        return plan;
    }

    @Override
    public HisTreatmentPlan updateTreatmentPlan(Long id, HisTreatmentPlan plan, Long currentUserId) {
        HisTreatmentPlan existing = treatmentPlanMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("治疗方案不存在");
        }

        BeanUtils.copyProperties(plan, existing, "id", "createdAt", "createdBy");
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(currentUserId);

        treatmentPlanMapper.updateById(existing);
        log.info("更新治疗方案成功，ID: {}", id);
        return existing;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void executeTreatmentPlan(Long id, Long currentUserId) {
        HisTreatmentPlan plan = treatmentPlanMapper.selectById(id);
        if (plan == null) {
            throw new BusinessException("治疗方案不存在");
        }

        plan.setExecutionStatus("in_progress");
        plan.setStartTime(LocalDateTime.now());
        plan.setUpdatedAt(LocalDateTime.now());
        plan.setUpdatedBy(currentUserId);

        treatmentPlanMapper.updateById(plan);
        log.info("执行治疗方案成功，ID: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeTreatmentPlan(Long id, Long currentUserId) {
        HisTreatmentPlan plan = treatmentPlanMapper.selectById(id);
        if (plan == null) {
            throw new BusinessException("治疗方案不存在");
        }

        plan.setExecutionStatus("completed");
        plan.setEndTime(LocalDateTime.now());
        plan.setUpdatedAt(LocalDateTime.now());
        plan.setUpdatedBy(currentUserId);

        treatmentPlanMapper.updateById(plan);
        log.info("完成治疗方案成功，ID: {}", id);
    }

    @Override
    public List<HisTreatmentPlan> getTreatmentPlans(Long medicalRecordId) {
        return treatmentPlanMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<HisTreatmentPlan>()
                .eq(HisTreatmentPlan::getMedicalRecordId, medicalRecordId)
                .orderByDesc(HisTreatmentPlan::getCreatedAt)
        );
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisPrescription createPrescription(HisPrescription prescription, List<HisPrescriptionItem> items, Long currentUserId) {
        // 生成处方编号
        String prescriptionNumber = generatePrescriptionNumber(prescription.getMerchantId());
        prescription.setPrescriptionNumber(prescriptionNumber);
        prescription.setPrescriptionStatus("active");
        prescription.setReviewStatus("pending");
        prescription.setDispensingStatus("pending");
        prescription.setCreatedBy(currentUserId);
        prescription.setCreatedAt(LocalDateTime.now());

        prescriptionMapper.insert(prescription);

        // 插入处方明细
        if (items != null && !items.isEmpty()) {
            for (HisPrescriptionItem item : items) {
                item.setPrescriptionId(prescription.getId());
                item.setCreatedAt(LocalDateTime.now());
                prescriptionItemMapper.insert(item);
            }
        }

        log.info("创建处方成功，处方编号：{}", prescriptionNumber);
        return prescription;
    }

    @Override
    public HisPrescription updatePrescription(Long id, HisPrescription prescription, Long currentUserId) {
        HisPrescription existing = prescriptionMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("处方不存在");
        }

        if ("approved".equals(existing.getReviewStatus())) {
            throw new BusinessException("已审核处方不能修改");
        }

        BeanUtils.copyProperties(prescription, existing, "id", "createdAt", "createdBy");
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(currentUserId);

        prescriptionMapper.updateById(existing);
        log.info("更新处方成功，ID: {}", id);
        return existing;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void reviewPrescription(Long id, String status, String comment, Long pharmacistId) {
        HisPrescription prescription = prescriptionMapper.selectById(id);
        if (prescription == null) {
            throw new BusinessException("处方不存在");
        }

        prescription.setReviewStatus(status);
        prescription.setPharmacistId(pharmacistId);
        prescription.setPharmacistName("药师");
        prescription.setReviewTime(LocalDateTime.now());
        prescription.setReviewComment(comment);
        prescription.setUpdatedAt(LocalDateTime.now());

        prescriptionMapper.updateById(prescription);
        log.info("审核处方成功，ID: {}, 状态：{}", id, status);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void dispensePrescription(Long id, Long dispenserId) {
        HisPrescription prescription = prescriptionMapper.selectById(id);
        if (prescription == null) {
            throw new BusinessException("处方不存在");
        }

        if (!"approved".equals(prescription.getReviewStatus())) {
            throw new BusinessException("处方未通过审核，不能发药");
        }

        prescription.setDispensingStatus("dispensed");
        prescription.setDispenserId(dispenserId);
        prescription.setDispenseTime(LocalDateTime.now());
        prescription.setUpdatedAt(LocalDateTime.now());

        prescriptionMapper.updateById(prescription);
        log.info("发药成功，处方 ID: {}", id);
    }

    @Override
    public List<HisPrescription> getPrescriptions(Long medicalRecordId) {
        return prescriptionMapper.selectByMedicalRecordId(medicalRecordId);
    }

    @Override
    public List<HisPrescriptionItem> getPrescriptionItems(Long prescriptionId) {
        return prescriptionItemMapper.selectByPrescriptionId(prescriptionId);
    }

    @Override
    public List<HisPrescription> getPendingReviewPrescriptions(Long merchantId) {
        return prescriptionMapper.selectPendingReview(merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentFee addTreatmentFee(HisTreatmentFee fee, Long currentUserId) {
        fee.setPaymentStatus("unpaid");
        fee.setActualAmount(fee.getTotalAmount().subtract(fee.getDiscountAmount()));
        fee.setCreatedBy(currentUserId);
        fee.setCreatedAt(LocalDateTime.now());
        
        treatmentFeeMapper.insert(fee);
        log.info("添加费用明细成功，ID: {}", fee.getId());
        return fee;
    }

    @Override
    public HisTreatmentFee updateTreatmentFee(Long id, HisTreatmentFee fee, Long currentUserId) {
        HisTreatmentFee existing = treatmentFeeMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("费用明细不存在");
        }

        if ("paid".equals(existing.getPaymentStatus())) {
            throw new BusinessException("已支付费用不能修改");
        }

        BeanUtils.copyProperties(fee, existing, "id", "createdAt", "createdBy");
        existing.setActualAmount(fee.getTotalAmount().subtract(fee.getDiscountAmount()));
        existing.setUpdatedAt(LocalDateTime.now());
        existing.setUpdatedBy(currentUserId);

        treatmentFeeMapper.updateById(existing);
        log.info("更新费用明细成功，ID: {}", id);
        return existing;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void payFee(Long id, String paymentMethod, Long currentUserId) {
        HisTreatmentFee fee = treatmentFeeMapper.selectById(id);
        if (fee == null) {
            throw new BusinessException("费用明细不存在");
        }

        fee.setPaymentStatus("paid");
        fee.setPaymentMethod(paymentMethod);
        fee.setPaymentTime(LocalDateTime.now());
        fee.setUpdatedAt(LocalDateTime.now());

        treatmentFeeMapper.updateById(fee);
        log.info("支付费用成功，ID: {}", id);
    }

    @Override
    public List<HisTreatmentFee> getTreatmentFees(Long medicalRecordId) {
        return treatmentFeeMapper.selectByMedicalRecordId(medicalRecordId);
    }

    @Override
    public java.math.BigDecimal sumTotalAmount(Long merchantId, LocalDateTime startTime, LocalDateTime endTime) {
        return treatmentFeeMapper.sumTotalAmountByDateRange(merchantId, startTime, endTime);
    }

    @Override
    public List<HisTreatmentFee> groupFeesByType(Long merchantId) {
        return treatmentFeeMapper.groupByFeeType(merchantId);
    }

    /**
     * 生成处方编号
     */
    private String generatePrescriptionNumber(Long merchantId) {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String uuid = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "RX" + merchantId + dateStr + uuid;
    }

    // ==================== 诊疗管理模块新增方法实现 ====================

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentPlanResponse createTreatmentPlanWithRecords(HisTreatmentPlanRequest request, Long currentUserId) {
        // 1. 创建治疗方案
        HisTreatmentPlan plan = new HisTreatmentPlan();
        BeanUtils.copyProperties(request, plan);
        plan.setPlanTime(LocalDateTime.now());
        plan.setExecutionStatus(request.getExecutionStatus() != null ? request.getExecutionStatus() : "pending");
        plan.setReviewStatus("pending");
        plan.setCreatedBy(currentUserId);
        plan.setCreatedAt(LocalDateTime.now());

        treatmentPlanMapper.insert(plan);

        // 2. 创建治疗记录
        if (request.getTreatmentRecords() != null && !request.getTreatmentRecords().isEmpty()) {
            for (HisTreatmentPlanRequest.TreatmentRecordItem recordItem : request.getTreatmentRecords()) {
                HisTreatmentRecord record = new HisTreatmentRecord();
                record.setTreatmentPlanId(plan.getId());
                record.setMedicalRecordId(plan.getMedicalRecordId());
                record.setTreatmentId(recordItem.getTreatmentId());
                record.setTreatmentName(recordItem.getTreatmentName());
                record.setTreatmentType(recordItem.getTreatmentType());
                record.setTreatmentDescription(recordItem.getTreatmentDescription());
                record.setDoctorId(recordItem.getDoctorId());
                record.setDoctorName(recordItem.getDoctorName());
                record.setPlannedExecutionTime(recordItem.getPlannedExecutionTime());
                record.setDuration(recordItem.getDuration());
                record.setIsCharged(recordItem.getIsCharged());
                record.setExecutionStatus("pending");
                record.setCreatedBy(currentUserId);
                record.setCreatedAt(LocalDateTime.now());

                treatmentRecordMapper.insert(record);

                // 3. 如果需要收费，创建费用明细
                if (Boolean.TRUE.equals(recordItem.getIsCharged()) && recordItem.getUnitPrice() != null) {
                    HisTreatmentFee fee = new HisTreatmentFee();
                    fee.setMedicalRecordId(plan.getMedicalRecordId());
                    fee.setTreatmentId(record.getId());
                    fee.setMerchantId(currentUserId);
                    fee.setFeeType("treatment");
                    fee.setFeeItemName(recordItem.getTreatmentName());
                    fee.setFeeItemId(recordItem.getTreatmentId());
                    fee.setQuantity(recordItem.getQuantity() != null ? recordItem.getQuantity() : 1);
                    fee.setUnitPrice(recordItem.getUnitPrice());
                    fee.setTotalAmount(recordItem.getUnitPrice().multiply(BigDecimal.valueOf(recordItem.getQuantity() != null ? recordItem.getQuantity() : 1)));
                    fee.setDiscountAmount(BigDecimal.ZERO);
                    fee.setActualAmount(fee.getTotalAmount());
                    fee.setPaymentStatus("unpaid");
                    fee.setCreatedBy(currentUserId);
                    fee.setCreatedAt(LocalDateTime.now());

                    treatmentFeeMapper.insert(fee);

                    // 关联治疗记录和费用
                    record.setFeeId(fee.getId());
                    treatmentRecordMapper.updateById(record);
                }
            }
        }

        // 4. 返回完整的治疗方案响应
        return getTreatmentPlanDetail(plan.getId());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentPlanResponse updateTreatmentPlanWithRecords(Long id, HisTreatmentPlanRequest request, Long currentUserId) {
        // 1. 查询现有治疗方案
        HisTreatmentPlan existingPlan = treatmentPlanMapper.selectById(id);
        if (existingPlan == null) {
            throw new BusinessException("治疗方案不存在");
        }

        // 2. 更新治疗方案基本信息
        BeanUtils.copyProperties(request, existingPlan, "id", "createdAt", "createdBy");
        existingPlan.setUpdatedAt(LocalDateTime.now());
        existingPlan.setUpdatedBy(currentUserId);
        treatmentPlanMapper.updateById(existingPlan);

        // 3. 更新治疗记录（简化处理：先删除再新增，实际业务可能需要更复杂的逻辑）
        List<HisTreatmentRecord> existingRecords = treatmentRecordMapper.selectByTreatmentPlanId(id);
        for (HisTreatmentRecord record : existingRecords) {
            treatmentRecordMapper.deleteById(record.getId());
        }

        if (request.getTreatmentRecords() != null && !request.getTreatmentRecords().isEmpty()) {
            for (HisTreatmentPlanRequest.TreatmentRecordItem recordItem : request.getTreatmentRecords()) {
                HisTreatmentRecord record = new HisTreatmentRecord();
                record.setTreatmentPlanId(id);
                record.setMedicalRecordId(existingPlan.getMedicalRecordId());
                record.setTreatmentId(recordItem.getTreatmentId());
                record.setTreatmentName(recordItem.getTreatmentName());
                record.setTreatmentType(recordItem.getTreatmentType());
                record.setTreatmentDescription(recordItem.getTreatmentDescription());
                record.setDoctorId(recordItem.getDoctorId());
                record.setDoctorName(recordItem.getDoctorName());
                record.setPlannedExecutionTime(recordItem.getPlannedExecutionTime());
                record.setDuration(recordItem.getDuration());
                record.setIsCharged(recordItem.getIsCharged());
                record.setExecutionStatus("pending");
                record.setCreatedBy(currentUserId);
                record.setCreatedAt(LocalDateTime.now());

                treatmentRecordMapper.insert(record);
            }
        }

        // 4. 返回完整的治疗方案响应
        return getTreatmentPlanDetail(id);
    }

    @Override
    public HisTreatmentPlanResponse getTreatmentPlanDetail(Long id) {
        HisTreatmentPlan plan = treatmentPlanMapper.selectById(id);
        if (plan == null) {
            throw new BusinessException("治疗方案不存在");
        }

        HisTreatmentPlanResponse response = new HisTreatmentPlanResponse();
        BeanUtils.copyProperties(plan, response);

        // 查询治疗记录
        List<HisTreatmentRecord> records = treatmentRecordMapper.selectByTreatmentPlanId(id);
        if (!records.isEmpty()) {
            List<HisTreatmentPlanResponse.TreatmentRecordVO> recordVOs = records.stream()
                .map(record -> {
                    HisTreatmentPlanResponse.TreatmentRecordVO vo = new HisTreatmentPlanResponse.TreatmentRecordVO();
                    BeanUtils.copyProperties(record, vo);
                    
                    // 查询费用信息
                    if (record.getFeeId() != null) {
                        HisTreatmentFee fee = treatmentFeeMapper.selectById(record.getFeeId());
                        if (fee != null) {
                            vo.setFeeAmount(fee.getActualAmount());
                        }
                    }
                    return vo;
                })
                .collect(Collectors.toList());
            response.setTreatmentRecords(recordVOs);
        }

        // 查询费用汇总
        Map<String, Object> feeSummary = getFeeSummary(plan.getMedicalRecordId());
        if (!feeSummary.isEmpty()) {
            HisTreatmentPlanResponse.FeeSummaryVO summaryVO = new HisTreatmentPlanResponse.FeeSummaryVO();
            summaryVO.setTotalAmount((BigDecimal) feeSummary.getOrDefault("totalAmount", BigDecimal.ZERO));
            summaryVO.setPaidAmount((BigDecimal) feeSummary.getOrDefault("paidAmount", BigDecimal.ZERO));
            summaryVO.setUnpaidAmount((BigDecimal) feeSummary.getOrDefault("unpaidAmount", BigDecimal.ZERO));
            summaryVO.setInsuranceAmount(BigDecimal.ZERO);
            summaryVO.setSelfPayAmount(summaryVO.getTotalAmount().subtract(summaryVO.getPaidAmount()));
            response.setFeeSummary(summaryVO);
        }

        return response;
    }

    @Override
    public List<HisTreatmentPlanResponse> searchTreatmentPlans(Long medicalRecordId, String executionStatus, Long merchantId) {
        List<HisTreatmentPlan> plans;
        
        if (medicalRecordId != null) {
            plans = treatmentPlanMapper.selectByMedicalRecordId(medicalRecordId);
        } else if (executionStatus != null) {
            plans = treatmentPlanMapper.selectByExecutionStatus(merchantId, executionStatus);
        } else {
            com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<HisTreatmentPlan> wrapper = 
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<>();
            if (merchantId != null) {
                wrapper.eq(HisTreatmentPlan::getCreatedBy, merchantId);
            }
            wrapper.orderByDesc(HisTreatmentPlan::getCreatedAt);
            plans = treatmentPlanMapper.selectList(wrapper);
        }

        return plans.stream()
            .map(plan -> {
                HisTreatmentPlanResponse response = new HisTreatmentPlanResponse();
                BeanUtils.copyProperties(plan, response);
                return response;
            })
            .collect(Collectors.toList());
    }

    @Override
    public HisTreatmentFeeCalculateResponse calculateTreatmentFees(HisTreatmentFeeCalculateRequest request) {
        HisTreatmentFeeCalculateResponse response = new HisTreatmentFeeCalculateResponse();
        response.setMedicalRecordId(request.getMedicalRecordId());
        response.setTreatmentPlanId(request.getTreatmentPlanId());

        List<HisTreatmentFeeCalculateResponse.FeeDetail> feeDetails = new ArrayList<>();
        HisTreatmentFeeCalculateResponse.FeeSummary summary = new HisTreatmentFeeCalculateResponse.FeeSummary();
        Map<String, HisTreatmentFeeCalculateResponse.TypeSummary> typeSummaryMap = new HashMap<>();

        BigDecimal totalOriginalAmount = BigDecimal.ZERO;
        BigDecimal totalDiscountAmount = BigDecimal.ZERO;
        BigDecimal totalDiscountedAmount = BigDecimal.ZERO;
        BigDecimal totalInsuranceAmount = BigDecimal.ZERO;
        BigDecimal totalSelfPayAmount = BigDecimal.ZERO;

        // 计算每个费用项目
        if (request.getFeeItems() != null) {
            for (HisTreatmentFeeCalculateRequest.FeeItem item : request.getFeeItems()) {
                HisTreatmentFeeCalculateResponse.FeeDetail detail = new HisTreatmentFeeCalculateResponse.FeeDetail();
                detail.setFeeType(item.getFeeType());
                detail.setFeeItemId(item.getFeeItemId());
                detail.setFeeItemName(item.getFeeItemName());
                detail.setQuantity(item.getQuantity());
                detail.setUnitPrice(item.getUnitPrice());

                // 计算原价总额
                BigDecimal originalAmount = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
                detail.setOriginalAmount(originalAmount);

                // 计算折扣
                BigDecimal discountRate = item.getDiscountRate() != null ? item.getDiscountRate() : BigDecimal.ONE;
                detail.setDiscountRate(discountRate);
                BigDecimal discountedAmount = originalAmount.multiply(discountRate);
                BigDecimal discountAmount = originalAmount.subtract(discountedAmount);
                detail.setDiscountAmount(discountAmount);
                detail.setDiscountedAmount(discountedAmount);

                // 计算医保报销
                Boolean isInsuranceItem = item.getIsInsuranceItem() != null && item.getIsInsuranceItem();
                detail.setIsInsuranceItem(isInsuranceItem);
                BigDecimal insuranceRate = isInsuranceItem && item.getInsuranceRate() != null ? item.getInsuranceRate() : BigDecimal.ZERO;
                detail.setInsuranceRate(insuranceRate);
                BigDecimal insuranceAmount = discountedAmount.multiply(insuranceRate);
                detail.setInsuranceAmount(insuranceAmount);

                // 计算自付金额
                BigDecimal selfPayAmount = discountedAmount.subtract(insuranceAmount);
                detail.setSelfPayAmount(selfPayAmount);

                feeDetails.add(detail);

                // 累加汇总
                totalOriginalAmount = totalOriginalAmount.add(originalAmount);
                totalDiscountAmount = totalDiscountAmount.add(discountAmount);
                totalDiscountedAmount = totalDiscountedAmount.add(discountedAmount);
                totalInsuranceAmount = totalInsuranceAmount.add(insuranceAmount);
                totalSelfPayAmount = totalSelfPayAmount.add(selfPayAmount);

                // 按类型汇总
                HisTreatmentFeeCalculateResponse.TypeSummary typeSummary = typeSummaryMap.computeIfAbsent(
                    item.getFeeType(), 
                    k -> {
                        HisTreatmentFeeCalculateResponse.TypeSummary s = new HisTreatmentFeeCalculateResponse.TypeSummary();
                        s.setFeeType(k);
                        s.setFeeTypeName(getFeeTypeName(k));
                        s.setItemCount(0);
                        s.setTotalAmount(BigDecimal.ZERO);
                        s.setInsuranceAmount(BigDecimal.ZERO);
                        s.setSelfPayAmount(BigDecimal.ZERO);
                        return s;
                    }
                );
                typeSummary.setItemCount(typeSummary.getItemCount() + 1);
                typeSummary.setTotalAmount(typeSummary.getTotalAmount().add(discountedAmount));
                typeSummary.setInsuranceAmount(typeSummary.getInsuranceAmount().add(insuranceAmount));
                typeSummary.setSelfPayAmount(typeSummary.getSelfPayAmount().add(selfPayAmount));
            }
        }

        // 设置汇总信息
        summary.setTotalOriginalAmount(totalOriginalAmount);
        summary.setTotalDiscountAmount(totalDiscountAmount);
        summary.setTotalDiscountedAmount(totalDiscountedAmount);
        summary.setTotalInsuranceAmount(totalInsuranceAmount);
        summary.setTotalSelfPayAmount(totalSelfPayAmount);
        summary.setTypeSummaries(new ArrayList<>(typeSummaryMap.values()));

        response.setFeeDetails(feeDetails);
        response.setFeeSummary(summary);

        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentRecord updateTreatmentRecordStatus(Long id, HisTreatmentRecordStatusUpdateRequest request, Long currentUserId) {
        HisTreatmentRecord record = treatmentRecordMapper.selectById(id);
        if (record == null) {
            throw new BusinessException("治疗记录不存在");
        }

        // 更新状态
        if (request.getExecutionStatus() != null) {
            String oldStatus = record.getExecutionStatus();
            record.setExecutionStatus(request.getExecutionStatus());

            // 如果状态变为已完成，记录实际执行时间
            if ("completed".equals(request.getExecutionStatus())) {
                record.setActualExecutionTime(LocalDateTime.now());
                
                // 更新关联的费用状态
                if (record.getFeeId() != null) {
                    treatmentFeeMapper.updatePaymentStatus(
                        record.getFeeId(), 
                        "unpaid", 
                        null, 
                        null
                    );
                }
            }

            // 验证状态流转的合法性
            validateStatusTransition(oldStatus, request.getExecutionStatus());
        }

        // 更新其他信息
        if (request.getTreatmentResult() != null) {
            record.setTreatmentResult(request.getTreatmentResult());
        }
        if (request.getAdverseReactions() != null) {
            record.setAdverseReactions(request.getAdverseReactions());
        }
        if (request.getHandlingMeasures() != null) {
            record.setHandlingMeasures(request.getHandlingMeasures());
        }
        if (request.getRemarks() != null) {
            record.setRemarks(request.getRemarks());
        }

        record.setUpdatedAt(LocalDateTime.now());
        record.setUpdatedBy(currentUserId);

        treatmentRecordMapper.updateById(record);

        // 如果所有治疗记录都已完成，更新治疗方案状态
        if ("completed".equals(record.getExecutionStatus())) {
            checkAndUpdateTreatmentPlanStatus(record.getTreatmentPlanId());
        }

        return record;
    }

    @Override
    public List<HisTreatmentRecord> getTreatmentRecordsByPlanId(Long treatmentPlanId) {
        return treatmentRecordMapper.selectByTreatmentPlanId(treatmentPlanId);
    }

    @Override
    public Map<String, Object> getFeeSummary(Long medicalRecordId) {
        Map<String, Object> summary = new HashMap<>();
        
        if (medicalRecordId == null) {
            return summary;
        }

        BigDecimal totalAmount = treatmentFeeMapper.sumTotalAmount(medicalRecordId);
        BigDecimal paidAmount = treatmentFeeMapper.sumPaidAmount(medicalRecordId);
        
        summary.put("totalAmount", totalAmount);
        summary.put("paidAmount", paidAmount);
        summary.put("unpaidAmount", totalAmount.subtract(paidAmount));
        summary.put("totalCount", treatmentFeeMapper.selectCount(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<HisTreatmentFee>()
                .eq(HisTreatmentFee::getMedicalRecordId, medicalRecordId)
        ));

        return summary;
    }

    /**
     * 获取费用类型名称
     */
    private String getFeeTypeName(String feeType) {
        Map<String, String> feeTypeNames = new HashMap<>();
        feeTypeNames.put("registration", "挂号费");
        feeTypeNames.put("examination", "检查费");
        feeTypeNames.put("treatment", "治疗费");
        feeTypeNames.put("medicine", "药品费");
        feeTypeNames.put("surgery", "手术费");
        feeTypeNames.put("material", "材料费");
        feeTypeNames.put("other", "其他");
        return feeTypeNames.getOrDefault(feeType, feeType);
    }

    /**
     * 验证状态流转的合法性
     */
    private void validateStatusTransition(String oldStatus, String newStatus) {
        // 定义合法的状态流转
        Map<String, List<String>> validTransitions = new HashMap<>();
        validTransitions.put("pending", Arrays.asList("in_progress", "cancelled"));
        validTransitions.put("in_progress", Arrays.asList("completed", "exception", "cancelled"));
        validTransitions.put("completed", Arrays.asList());
        validTransitions.put("cancelled", Arrays.asList());
        validTransitions.put("exception", Arrays.asList("in_progress", "cancelled"));

        List<String> allowedStatuses = validTransitions.getOrDefault(oldStatus, Arrays.asList());
        if (!allowedStatuses.contains(newStatus)) {
            throw new BusinessException(String.format("状态流转不合法：不能从 %s 流转到 %s", oldStatus, newStatus));
        }
    }

    /**
     * 检查并更新治疗方案状态
     */
    private void checkAndUpdateTreatmentPlanStatus(Long treatmentPlanId) {
        List<HisTreatmentRecord> records = treatmentRecordMapper.selectByTreatmentPlanId(treatmentPlanId);
        
        if (records.isEmpty()) {
            return;
        }

        // 检查是否所有记录都已完成
        boolean allCompleted = records.stream()
            .allMatch(record -> "completed".equals(record.getExecutionStatus()));

        if (allCompleted) {
            treatmentPlanMapper.updateExecutionStatus(treatmentPlanId, "completed");
        }
    }
}
