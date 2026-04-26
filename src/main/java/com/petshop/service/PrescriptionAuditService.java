package com.petshop.service;

import com.petshop.entity.Prescription;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface PrescriptionAuditService {

    /**
     * 上传处方图片
     * @param userId 用户 ID
     * @param prescriptionId 处方 ID
     * @param images 处方图片
     * @return 图片 URL 列表
     */
    List<String> uploadPrescriptionImages(Integer userId, Integer prescriptionId, MultipartFile[] images);

    /**
     * 提交处方审核
     * @param prescriptionId 处方 ID
     * @return 提交结果
     */
    boolean submitForAudit(Integer prescriptionId);

    /**
     * 审核处方
     * @param prescriptionId 处方 ID
     * @param approved 是否通过
     * @param reason 审核原因
     * @param auditorId 审核人 ID
     * @return 审核结果
     */
    boolean auditPrescription(Integer prescriptionId, boolean approved, String reason, Integer auditorId);

    /**
     * 获取处方状态
     * @param prescriptionId 处方 ID
     * @return 处方状态
     */
    String getPrescriptionStatus(Integer prescriptionId);

    /**
     * 查询用户的处方列表
     * @param userId 用户 ID
     * @return 处方列表
     */
    List<Prescription> getUserPrescriptions(Integer userId);

    /**
     * 查询待审核的处方列表
     * @return 待审核处方列表
     */
    List<Prescription> getPendingPrescriptions();

    /**
     * 验证处方是否有效且已审核通过
     * @param prescriptionId 处方 ID
     * @return 是否有效
     */
    boolean isValidPrescription(Integer prescriptionId);
}
