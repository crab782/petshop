package com.petshop.service.his;

import com.petshop.entity.his.*;

import java.util.List;

/**
 * HIS 检查检验服务接口
 */
public interface HisExaminationService {

    /**
     * 创建检查项目
     */
    HisExaminationItem createExaminationItem(HisExaminationItem item, Long currentUserId);

    /**
     * 更新检查项目
     */
    HisExaminationItem updateExaminationItem(Long id, HisExaminationItem item, Long currentUserId);

    /**
     * 删除检查项目
     */
    void deleteExaminationItem(Long id);

    /**
     * 获取检查项目列表
     */
    List<HisExaminationItem> getExaminationItems(Long merchantId, String category);

    /**
     * 创建检查申请
     */
    HisExaminationApplication createExaminationApplication(HisExaminationApplication application, Long currentUserId);

    /**
     * 更新检查申请
     */
    HisExaminationApplication updateExaminationApplication(Long id, HisExaminationApplication application, Long currentUserId);

    /**
     * 取消检查申请
     */
    void cancelExaminationApplication(Long id, Long currentUserId);

    /**
     * 获取检查申请列表
     */
    List<HisExaminationApplication> getExaminationApplications(Long medicalRecordId);

    /**
     * 开始检查
     */
    void startExamination(Long applicationId, Long currentUserId);

    /**
     * 完成检查
     */
    void completeExamination(Long applicationId, Long currentUserId);

    /**
     * 提交检查结果
     */
    HisExaminationResult submitExaminationResult(HisExaminationResult result, Long currentUserId);

    /**
     * 审核检查结果
     */
    void reviewExaminationResult(Long id, String status, String comment, Long reviewerId);

    /**
     * 获取检查结果
     */
    HisExaminationResult getExaminationResult(Long applicationId);

    /**
     * 获取检查结果列表
     */
    List<HisExaminationResult> getExaminationResults(Long medicalRecordId);

    /**
     * 生成检查报告
     */
    void generateReport(Long resultId, Long currentUserId);
}
