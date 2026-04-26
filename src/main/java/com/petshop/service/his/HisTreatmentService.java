package com.petshop.service.his;

import com.petshop.dto.his.*;
import com.petshop.entity.his.*;

import java.util.List;
import java.util.Map;

/**
 * HIS 诊疗服务接口
 */
public interface HisTreatmentService {

    /**
     * 创建接诊记录
     */
    HisConsultationRecord createConsultationRecord(HisConsultationRecord record, Long currentUserId);

    /**
     * 更新接诊记录
     */
    HisConsultationRecord updateConsultationRecord(Long id, HisConsultationRecord record, Long currentUserId);

    /**
     * 获取接诊记录列表
     */
    List<HisConsultationRecord> getConsultationRecords(Long medicalRecordId);

    /**
     * 完成接诊
     */
    void completeConsultation(Long id, Long currentUserId);

    /**
     * 创建诊断结果
     */
    HisDiagnosisResult createDiagnosisResult(HisDiagnosisResult result, Long currentUserId);

    /**
     * 更新诊断结果
     */
    HisDiagnosisResult updateDiagnosisResult(Long id, HisDiagnosisResult result, Long currentUserId);

    /**
     * 审核诊断结果
     */
    void reviewDiagnosisResult(Long id, String status, String comment, Long reviewerId);

    /**
     * 获取诊断结果列表
     */
    List<HisDiagnosisResult> getDiagnosisResults(Long medicalRecordId);

    /**
     * 创建治疗方案
     */
    HisTreatmentPlan createTreatmentPlan(HisTreatmentPlan plan, Long currentUserId);

    /**
     * 更新治疗方案
     */
    HisTreatmentPlan updateTreatmentPlan(Long id, HisTreatmentPlan plan, Long currentUserId);

    /**
     * 执行治疗方案
     */
    void executeTreatmentPlan(Long id, Long currentUserId);

    /**
     * 完成治疗方案
     */
    void completeTreatmentPlan(Long id, Long currentUserId);

    /**
     * 获取治疗方案列表
     */
    List<HisTreatmentPlan> getTreatmentPlans(Long medicalRecordId);

    /**
     * 创建处方
     */
    HisPrescription createPrescription(HisPrescription prescription, List<HisPrescriptionItem> items, Long currentUserId);

    /**
     * 更新处方
     */
    HisPrescription updatePrescription(Long id, HisPrescription prescription, Long currentUserId);

    /**
     * 审核处方
     */
    void reviewPrescription(Long id, String status, String comment, Long pharmacistId);

    /**
     * 发药
     */
    void dispensePrescription(Long id, Long dispenserId);

    /**
     * 获取处方列表
     */
    List<HisPrescription> getPrescriptions(Long medicalRecordId);

    /**
     * 获取处方明细
     */
    List<HisPrescriptionItem> getPrescriptionItems(Long prescriptionId);

    /**
     * 获取待审核处方列表
     */
    List<HisPrescription> getPendingReviewPrescriptions(Long merchantId);

    /**
     * 添加费用明细
     */
    HisTreatmentFee addTreatmentFee(HisTreatmentFee fee, Long currentUserId);

    /**
     * 更新费用明细
     */
    HisTreatmentFee updateTreatmentFee(Long id, HisTreatmentFee fee, Long currentUserId);

    /**
     * 支付费用
     */
    void payFee(Long id, String paymentMethod, Long currentUserId);

    /**
     * 获取费用列表
     */
    List<HisTreatmentFee> getTreatmentFees(Long medicalRecordId);

    /**
     * 统计总收入
     */
    java.math.BigDecimal sumTotalAmount(Long merchantId, java.time.LocalDateTime startTime, java.time.LocalDateTime endTime);

    /**
     * 按费用类型统计收入
     */
    List<HisTreatmentFee> groupFeesByType(Long merchantId);

    // ==================== 诊疗管理模块新增方法 ====================

    /**
     * 创建治疗方案（包含治疗记录和费用明细）
     *
     * @param request 治疗方案请求
     * @param currentUserId 当前用户 ID
     * @return 治疗方案响应
     */
    HisTreatmentPlanResponse createTreatmentPlanWithRecords(HisTreatmentPlanRequest request, Long currentUserId);

    /**
     * 更新治疗方案（包含治疗记录）
     *
     * @param id 治疗方案 ID
     * @param request 治疗方案请求
     * @param currentUserId 当前用户 ID
     * @return 治疗方案响应
     */
    HisTreatmentPlanResponse updateTreatmentPlanWithRecords(Long id, HisTreatmentPlanRequest request, Long currentUserId);

    /**
     * 获取治疗方案详情
     *
     * @param id 治疗方案 ID
     * @return 治疗方案响应
     */
    HisTreatmentPlanResponse getTreatmentPlanDetail(Long id);

    /**
     * 检索治疗方案列表
     *
     * @param medicalRecordId 病历 ID（可选）
     * @param executionStatus 执行状态（可选）
     * @param merchantId 商家 ID
     * @return 治疗方案响应列表
     */
    List<HisTreatmentPlanResponse> searchTreatmentPlans(Long medicalRecordId, String executionStatus, Long merchantId);

    /**
     * 计算诊疗费用
     *
     * @param request 费用计算请求
     * @return 费用计算响应
     */
    HisTreatmentFeeCalculateResponse calculateTreatmentFees(HisTreatmentFeeCalculateRequest request);

    /**
     * 更新治疗记录状态
     *
     * @param id 治疗记录 ID
     * @param request 状态更新请求
     * @param currentUserId 当前用户 ID
     * @return 治疗记录
     */
    HisTreatmentRecord updateTreatmentRecordStatus(Long id, HisTreatmentRecordStatusUpdateRequest request, Long currentUserId);

    /**
     * 根据治疗方案 ID 获取治疗记录列表
     *
     * @param treatmentPlanId 治疗方案 ID
     * @return 治疗记录列表
     */
    List<HisTreatmentRecord> getTreatmentRecordsByPlanId(Long treatmentPlanId);

    /**
     * 获取费用汇总信息
     *
     * @param medicalRecordId 病历 ID
     * @return 费用汇总信息
     */
    Map<String, Object> getFeeSummary(Long medicalRecordId);
}
