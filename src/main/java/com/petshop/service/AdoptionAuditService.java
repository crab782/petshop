package com.petshop.service;

import com.petshop.entity.AdoptionApplication;

import java.util.List;

public interface AdoptionAuditService {

    /**
     * 提交领养申请
     * @param application 领养申请
     * @return 申请记录
     */
    AdoptionApplication submitApplication(AdoptionApplication application);

    /**
     * 审核领养申请
     * @param applicationId 申请 ID
     * @param approved 是否通过
     * @param notes 审核意见
     * @param auditorId 审核人 ID
     * @return 是否成功
     */
    boolean auditApplication(Long applicationId, boolean approved, String notes, Integer auditorId);

    /**
     * 获取用户的领养申请列表
     * @param userId 用户 ID
     * @return 申请列表
     */
    List<AdoptionApplication> getUserApplications(Integer userId);

    /**
     * 获取宠物的领养申请列表
     * @param petId 宠物 ID
     * @return 申请列表
     */
    List<AdoptionApplication> getPetApplications(Integer petId);

    /**
     * 获取待审核的领养申请列表
     * @return 申请列表
     */
    List<AdoptionApplication> getPendingApplications();

    /**
     * 获取领养申请详情
     * @param applicationId 申请 ID
     * @return 申请详情
     */
    AdoptionApplication getApplicationDetail(Long applicationId);

    /**
     * 处理回访提醒
     * @return 处理的回访数量
     */
    int processFollowUpReminders();

    /**
     * 更新回访状态
     * @param applicationId 申请 ID
     * @param followUpType 回访类型（7d/30d）
     * @param status 回访状态
     * @return 是否成功
     */
    boolean updateFollowUpStatus(Long applicationId, String followUpType, String status);

    /**
     * 取消领养申请
     * @param applicationId 申请 ID
     * @param userId 用户 ID
     * @return 是否成功
     */
    boolean cancelApplication(Long applicationId, Integer userId);

    /**
     * 获取当前用户对指定宠物的最近一条申请
     * @param userId 用户 ID
     * @param petId 宠物 ID
     * @return 最近申请，无申请时返回 null
     */
    AdoptionApplication getLatestApplication(Integer userId, Integer petId);
}
