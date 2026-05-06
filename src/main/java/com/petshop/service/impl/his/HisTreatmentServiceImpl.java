package com.petshop.service.impl.his;

import com.petshop.entity.his.HisConsultationRecord;
import com.petshop.entity.his.HisPrescription;
import com.petshop.entity.his.HisPrescriptionItem;
import com.petshop.entity.his.HisTreatmentFee;
import com.petshop.entity.his.HisTreatmentPlan;
import com.petshop.entity.his.HisTreatmentRecord;
import com.petshop.mapper.his.HisConsultationRecordMapper;
import com.petshop.mapper.his.HisDiagnosisResultMapper;
import com.petshop.mapper.his.HisPrescriptionItemMapper;
import com.petshop.mapper.his.HisPrescriptionMapper;
import com.petshop.mapper.his.HisTreatmentFeeMapper;
import com.petshop.mapper.his.HisTreatmentPlanMapper;
import com.petshop.mapper.his.HisTreatmentRecordMapper;


import com.petshop.dto.his.HisTreatmentFeeCalculateRequest;
import com.petshop.dto.his.HisTreatmentFeeCalculateResponse;
import com.petshop.dto.his.HisTreatmentPlanRequest;
import com.petshop.dto.his.HisTreatmentPlanResponse;
import com.petshop.dto.his.HisTreatmentRecordDTO;
import com.petshop.dto.his.HisTreatmentRecordStatusUpdateRequest;
import com.petshop.entity.his.HisDiagnosisResult;


import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.his.*;
import com.petshop.entity.his.*;
import com.petshop.mapper.his.*;
import com.petshop.service.his.HisTreatmentService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class HisTreatmentServiceImpl implements HisTreatmentService {

    @Autowired
    private HisConsultationRecordMapper hisConsultationRecordMapper;

    @Autowired
    private HisDiagnosisResultMapper hisDiagnosisResultMapper;

    @Autowired
    private HisTreatmentPlanMapper hisTreatmentPlanMapper;

    @Autowired
    private HisTreatmentRecordMapper hisTreatmentRecordMapper;

    @Autowired
    private HisPrescriptionMapper hisPrescriptionMapper;

    @Autowired
    private HisPrescriptionItemMapper hisPrescriptionItemMapper;

    @Autowired
    private HisTreatmentFeeMapper hisTreatmentFeeMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisConsultationRecord createConsultationRecord(HisConsultationRecord record, Long currentUserId) {
        record.setId(null);
        record.setCreatedAt(LocalDateTime.now());
        record.setCreatedBy(currentUserId);
        hisConsultationRecordMapper.insert(record);
        return record;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisConsultationRecord updateConsultationRecord(Long id, HisConsultationRecord record, Long currentUserId) {
        HisConsultationRecord existingRecord = hisConsultationRecordMapper.selectById(id);
        if (existingRecord != null) {
            BeanUtils.copyProperties(record, existingRecord);
            existingRecord.setUpdatedAt(LocalDateTime.now());
            existingRecord.setUpdatedBy(currentUserId);
            hisConsultationRecordMapper.updateById(existingRecord);
        }
        return existingRecord;
    }

    @Override
    public List<HisConsultationRecord> getConsultationRecords(Long medicalRecordId) {
        LambdaQueryWrapper<HisConsultationRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisConsultationRecord::getMedicalRecordId, medicalRecordId)
                .orderByDesc(HisConsultationRecord::getCreatedAt);
        return hisConsultationRecordMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeConsultation(Long id, Long currentUserId) {
        HisConsultationRecord record = hisConsultationRecordMapper.selectById(id);
        if (record != null) {
            record.setStatus("completed");
            record.setCompletedAt(LocalDateTime.now());
            record.setCompletedBy(currentUserId);
            record.setUpdatedAt(LocalDateTime.now());
            hisConsultationRecordMapper.updateById(record);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisDiagnosisResult createDiagnosisResult(HisDiagnosisResult result, Long currentUserId) {
        result.setId(null);
        result.setCreatedAt(LocalDateTime.now());
        result.setCreatedBy(currentUserId);
        hisDiagnosisResultMapper.insert(result);
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisDiagnosisResult updateDiagnosisResult(Long id, HisDiagnosisResult result, Long currentUserId) {
        HisDiagnosisResult existingResult = hisDiagnosisResultMapper.selectById(id);
        if (existingResult != null) {
            BeanUtils.copyProperties(result, existingResult);
            existingResult.setUpdatedAt(LocalDateTime.now());
            existingResult.setUpdatedBy(currentUserId);
            hisDiagnosisResultMapper.updateById(existingResult);
        }
        return existingResult;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void reviewDiagnosisResult(Long id, String status, String comment, Long reviewerId) {
        HisDiagnosisResult result = hisDiagnosisResultMapper.selectById(id);
        if (result != null) {
            result.setReviewStatus(status);
            result.setReviewComment(comment);
            result.setReviewerId(reviewerId);
            result.setReviewTime(LocalDateTime.now());
            hisDiagnosisResultMapper.updateById(result);
        }
    }

    @Override
    public List<HisDiagnosisResult> getDiagnosisResults(Long medicalRecordId) {
        LambdaQueryWrapper<HisDiagnosisResult> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDiagnosisResult::getMedicalRecordId, medicalRecordId)
                .orderByDesc(HisDiagnosisResult::getCreatedAt);
        return hisDiagnosisResultMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentPlan createTreatmentPlan(HisTreatmentPlan plan, Long currentUserId) {
        plan.setId(null);
        plan.setPlanNo(generatePlanNo());
        plan.setCreatedAt(LocalDateTime.now());
        plan.setCreatedBy(currentUserId);
        hisTreatmentPlanMapper.insert(plan);
        return plan;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentPlan updateTreatmentPlan(Long id, HisTreatmentPlan plan, Long currentUserId) {
        HisTreatmentPlan existingPlan = hisTreatmentPlanMapper.selectById(id);
        if (existingPlan != null) {
            BeanUtils.copyProperties(plan, existingPlan);
            existingPlan.setUpdatedAt(LocalDateTime.now());
            existingPlan.setUpdatedBy(currentUserId);
            hisTreatmentPlanMapper.updateById(existingPlan);
        }
        return existingPlan;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void executeTreatmentPlan(Long id, Long currentUserId) {
        HisTreatmentPlan plan = hisTreatmentPlanMapper.selectById(id);
        if (plan != null) {
            plan.setExecutionStatus("executing");
            plan.setStartedAt(LocalDateTime.now());
            plan.setStartedBy(currentUserId);
            plan.setUpdatedAt(LocalDateTime.now());
            hisTreatmentPlanMapper.updateById(plan);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeTreatmentPlan(Long id, Long currentUserId) {
        HisTreatmentPlan plan = hisTreatmentPlanMapper.selectById(id);
        if (plan != null) {
            plan.setExecutionStatus("completed");
            plan.setCompletedAt(LocalDateTime.now());
            plan.setCompletedBy(currentUserId);
            plan.setUpdatedAt(LocalDateTime.now());
            hisTreatmentPlanMapper.updateById(plan);
        }
    }

    @Override
    public List<HisTreatmentPlan> getTreatmentPlans(Long medicalRecordId) {
        LambdaQueryWrapper<HisTreatmentPlan> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisTreatmentPlan::getMedicalRecordId, medicalRecordId)
                .orderByDesc(HisTreatmentPlan::getCreatedAt);
        return hisTreatmentPlanMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisPrescription createPrescription(HisPrescription prescription, List<HisPrescriptionItem> items, Long currentUserId) {
        prescription.setId(null);
        prescription.setPrescriptionNo(generatePrescriptionNo());
        prescription.setCreatedAt(LocalDateTime.now());
        prescription.setCreatedBy(currentUserId);
        prescription.setAuditStatus("pending");
        hisPrescriptionMapper.insert(prescription);
        
        if (items != null && !items.isEmpty()) {
            for (HisPrescriptionItem item : items) {
                item.setPrescriptionId(prescription.getId());
                item.setCreatedAt(LocalDateTime.now());
                hisPrescriptionItemMapper.insert(item);
            }
        }
        
        return prescription;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisPrescription updatePrescription(Long id, HisPrescription prescription, Long currentUserId) {
        HisPrescription existingPrescription = hisPrescriptionMapper.selectById(id);
        if (existingPrescription != null) {
            BeanUtils.copyProperties(prescription, existingPrescription);
            existingPrescription.setUpdatedAt(LocalDateTime.now());
            existingPrescription.setUpdatedBy(currentUserId);
            hisPrescriptionMapper.updateById(existingPrescription);
        }
        return existingPrescription;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void reviewPrescription(Long id, String status, String comment, Long pharmacistId) {
        HisPrescription prescription = hisPrescriptionMapper.selectById(id);
        if (prescription != null) {
            prescription.setAuditStatus(status);
            prescription.setAuditComment(comment);
            prescription.setPharmacistId(pharmacistId);
            prescription.setAuditTime(LocalDateTime.now());
            hisPrescriptionMapper.updateById(prescription);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void dispensePrescription(Long id, Long dispenserId) {
        HisPrescription prescription = hisPrescriptionMapper.selectById(id);
        if (prescription != null && "approved".equals(prescription.getAuditStatus())) {
            prescription.setDispenseStatus("dispensed");
            prescription.setDispenserId(dispenserId);
            prescription.setDispenseTime(LocalDateTime.now());
            hisPrescriptionMapper.updateById(prescription);
        }
    }

    @Override
    public List<HisPrescription> getPrescriptions(Long medicalRecordId) {
        LambdaQueryWrapper<HisPrescription> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisPrescription::getMedicalRecordId, medicalRecordId)
                .orderByDesc(HisPrescription::getCreatedAt);
        return hisPrescriptionMapper.selectList(wrapper);
    }

    @Override
    public List<HisPrescriptionItem> getPrescriptionItems(Long prescriptionId) {
        LambdaQueryWrapper<HisPrescriptionItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisPrescriptionItem::getPrescriptionId, prescriptionId)
                .orderByAsc(HisPrescriptionItem::getItemOrder);
        return hisPrescriptionItemMapper.selectList(wrapper);
    }

    @Override
    public List<HisPrescription> getPendingReviewPrescriptions(Long merchantId) {
        LambdaQueryWrapper<HisPrescription> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisPrescription::getAuditStatus, "pending")
                .orderByAsc(HisPrescription::getCreatedAt);
        return hisPrescriptionMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentFee addTreatmentFee(HisTreatmentFee fee, Long currentUserId) {
        fee.setId(null);
        fee.setFeeNo(generateFeeNo());
        fee.setCreatedAt(LocalDateTime.now());
        fee.setCreatedBy(currentUserId);
        fee.setPaymentStatus("unpaid");
        hisTreatmentFeeMapper.insert(fee);
        return fee;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentFee updateTreatmentFee(Long id, HisTreatmentFee fee, Long currentUserId) {
        HisTreatmentFee existingFee = hisTreatmentFeeMapper.selectById(id);
        if (existingFee != null) {
            BeanUtils.copyProperties(fee, existingFee);
            existingFee.setUpdatedAt(LocalDateTime.now());
            existingFee.setUpdatedBy(currentUserId);
            hisTreatmentFeeMapper.updateById(existingFee);
        }
        return existingFee;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void payFee(Long id, String paymentMethod, Long currentUserId) {
        HisTreatmentFee fee = hisTreatmentFeeMapper.selectById(id);
        if (fee != null) {
            fee.setPaymentStatus("paid");
            fee.setPaymentMethod(paymentMethod);
            fee.setPaidAt(LocalDateTime.now());
            fee.setPaidBy(currentUserId);
            fee.setUpdatedAt(LocalDateTime.now());
            hisTreatmentFeeMapper.updateById(fee);
        }
    }

    @Override
    public List<HisTreatmentFee> getTreatmentFees(Long medicalRecordId) {
        LambdaQueryWrapper<HisTreatmentFee> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisTreatmentFee::getMedicalRecordId, medicalRecordId)
                .orderByDesc(HisTreatmentFee::getCreatedAt);
        return hisTreatmentFeeMapper.selectList(wrapper);
    }

    @Override
    public BigDecimal sumTotalAmount(Long merchantId, LocalDateTime startTime, LocalDateTime endTime) {
        LambdaQueryWrapper<HisTreatmentFee> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisTreatmentFee::getPaymentStatus, "paid");
        
        if (merchantId != null) {
            wrapper.eq(HisTreatmentFee::getMerchantId, merchantId);
        }
        
        if (startTime != null && endTime != null) {
            wrapper.ge(HisTreatmentFee::getCreatedAt, startTime)
                    .le(HisTreatmentFee::getCreatedAt, endTime);
        }
        
        List<HisTreatmentFee> fees = hisTreatmentFeeMapper.selectList(wrapper);
        return fees.stream()
                .map(HisTreatmentFee::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Override
    public List<HisTreatmentFee> groupFeesByType(Long merchantId) {
        LambdaQueryWrapper<HisTreatmentFee> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(HisTreatmentFee::getMerchantId, merchantId);
        }
        wrapper.orderByAsc(HisTreatmentFee::getFeeType);
        return hisTreatmentFeeMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentPlanResponse createTreatmentPlanWithRecords(HisTreatmentPlanRequest request, Long currentUserId) {
        HisTreatmentPlan plan = new HisTreatmentPlan();
        BeanUtils.copyProperties(request, plan);
        plan.setPlanNo(generatePlanNo());
        plan.setCreatedAt(LocalDateTime.now());
        plan.setCreatedBy(currentUserId);
        hisTreatmentPlanMapper.insert(plan);
        
        if (request.getTreatmentRecords() != null) {
            for (HisTreatmentRecordDTO recordDTO : request.getTreatmentRecords()) {
                HisTreatmentRecord record = new HisTreatmentRecord();
                BeanUtils.copyProperties(recordDTO, record);
                record.setPlanId(plan.getId());
                record.setCreatedAt(LocalDateTime.now());
                hisTreatmentRecordMapper.insert(record);
            }
        }
        
        return convertToResponse(plan);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentPlanResponse updateTreatmentPlanWithRecords(Long id, HisTreatmentPlanRequest request, Long currentUserId) {
        HisTreatmentPlan plan = hisTreatmentPlanMapper.selectById(id);
        if (plan != null) {
            BeanUtils.copyProperties(request, plan);
            plan.setUpdatedAt(LocalDateTime.now());
            plan.setUpdatedBy(currentUserId);
            hisTreatmentPlanMapper.updateById(plan);
        }
        return convertToResponse(plan);
    }

    @Override
    public HisTreatmentPlanResponse getTreatmentPlanDetail(Long id) {
        HisTreatmentPlan plan = hisTreatmentPlanMapper.selectById(id);
        return convertToResponse(plan);
    }

    @Override
    public List<HisTreatmentPlanResponse> searchTreatmentPlans(Long medicalRecordId, String executionStatus, Long merchantId) {
        LambdaQueryWrapper<HisTreatmentPlan> wrapper = new LambdaQueryWrapper<>();
        
        if (medicalRecordId != null) {
            wrapper.eq(HisTreatmentPlan::getMedicalRecordId, medicalRecordId);
        }
        if (executionStatus != null && !executionStatus.isEmpty()) {
            wrapper.eq(HisTreatmentPlan::getExecutionStatus, executionStatus);
        }
        
        List<HisTreatmentPlan> plans = hisTreatmentPlanMapper.selectList(wrapper);
        return plans.stream().map(this::convertToResponse).collect(Collectors.toList());
    }

    @Override
    public HisTreatmentFeeCalculateResponse calculateTreatmentFees(HisTreatmentFeeCalculateRequest request) {
        HisTreatmentFeeCalculateResponse response = new HisTreatmentFeeCalculateResponse();
        
        LambdaQueryWrapper<HisTreatmentFee> wrapper = new LambdaQueryWrapper<>();
        if (request.getMedicalRecordId() != null) {
            wrapper.eq(HisTreatmentFee::getMedicalRecordId, request.getMedicalRecordId());
        }
        if (request.getFeeType() != null && !request.getFeeType().isEmpty()) {
            wrapper.eq(HisTreatmentFee::getFeeType, request.getFeeType());
        }
        
        List<HisTreatmentFee> fees = hisTreatmentFeeMapper.selectList(wrapper);
        response.setFeeList(fees);
        
        BigDecimal total = fees.stream()
                .map(HisTreatmentFee::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        response.setTotalAmount(total);
        
        long paidCount = fees.stream().filter(f -> "paid".equals(f.getPaymentStatus())).count();
        response.setPaidCount((int) paidCount);
        response.setUnpaidCount(fees.size() - (int) paidCount);
        
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisTreatmentRecord updateTreatmentRecordStatus(Long id, HisTreatmentRecordStatusUpdateRequest request, Long currentUserId) {
        HisTreatmentRecord record = hisTreatmentRecordMapper.selectById(id);
        if (record != null) {
            record.setStatus(request.getStatus());
            if ("completed".equals(request.getStatus())) {
                record.setCompletedAt(LocalDateTime.now());
                record.setCompletedBy(currentUserId);
            }
            record.setUpdatedAt(LocalDateTime.now());
            hisTreatmentRecordMapper.updateById(record);
        }
        return record;
    }

    @Override
    public List<HisTreatmentRecord> getTreatmentRecordsByPlanId(Long treatmentPlanId) {
        LambdaQueryWrapper<HisTreatmentRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisTreatmentRecord::getPlanId, treatmentPlanId)
                .orderByAsc(HisTreatmentRecord::getExecOrder);
        return hisTreatmentRecordMapper.selectList(wrapper);
    }

    @Override
    public Map<String, Object> getFeeSummary(Long medicalRecordId) {
        Map<String, Object> summary = new HashMap<>();
        
        LambdaQueryWrapper<HisTreatmentFee> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisTreatmentFee::getMedicalRecordId, medicalRecordId);
        
        List<HisTreatmentFee> fees = hisTreatmentFeeMapper.selectList(wrapper);
        
        BigDecimal totalAmount = fees.stream()
                .map(HisTreatmentFee::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        summary.put("totalAmount", totalAmount);
        
        BigDecimal paidAmount = fees.stream()
                .filter(f -> "paid".equals(f.getPaymentStatus()))
                .map(HisTreatmentFee::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        summary.put("paidAmount", paidAmount);
        
        BigDecimal unpaidAmount = totalAmount.subtract(paidAmount);
        summary.put("unpaidAmount", unpaidAmount);
        
        Map<String, BigDecimal> amountByType = fees.stream()
                .collect(Collectors.groupingBy(
                        HisTreatmentFee::getFeeType,
                        Collectors.reducing(BigDecimal.ZERO, HisTreatmentFee::getAmount, BigDecimal::add)
                ));
        summary.put("amountByType", amountByType);
        
        return summary;
    }

    private HisTreatmentPlanResponse convertToResponse(HisTreatmentPlan plan) {
        if (plan == null) {
            return null;
        }
        
        HisTreatmentPlanResponse response = new HisTreatmentPlanResponse();
        BeanUtils.copyProperties(plan, response);
        
        List<HisTreatmentRecord> records = getTreatmentRecordsByPlanId(plan.getId());
        response.setTreatmentRecords(records);
        
        return response;
    }

    private String generatePlanNo() {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = String.valueOf((int)((Math.random() * 9000) + 1000));
        return "TP" + timestamp + random;
    }

    private String generatePrescriptionNo() {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = String.valueOf((int)((Math.random() * 9000) + 1000));
        return "RX" + timestamp + random;
    }

    private String generateFeeNo() {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = String.valueOf((int)((Math.random() * 9000) + 1000));
        return "TF" + timestamp + random;
    }
}
