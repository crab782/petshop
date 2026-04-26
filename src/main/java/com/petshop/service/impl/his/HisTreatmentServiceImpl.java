package com.petshop.service.impl.his;

import com.petshop.entity.his.*;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.his.*;
import com.petshop.service.his.HisTreatmentService;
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
 * HIS 诊疗服务实现类
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class HisTreatmentServiceImpl implements HisTreatmentService {

    private final HisConsultationRecordMapper consultationMapper;
    private final HisDiagnosisResultMapper diagnosisMapper;
    private final HisTreatmentPlanMapper treatmentPlanMapper;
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
}
