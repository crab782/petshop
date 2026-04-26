package com.petshop.service.his;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.his.*;
import com.petshop.entity.his.HisMedicalRecord;
import com.petshop.entity.his.HisMedicalRecordAttachment;
import com.petshop.entity.his.HisMedicalRecordPermission;

import java.util.List;

/**
 * HIS 病历服务接口
 */
public interface HisMedicalRecordService {

    /**
     * 创建病历
     */
    HisMedicalRecord createMedicalRecord(HisMedicalRecordCreateRequest request, Long merchantId, Long currentUserId);

    /**
     * 更新病历
     */
    HisMedicalRecord updateMedicalRecord(Long id, HisMedicalRecordUpdateRequest request, Long currentUserId);

    /**
     * 根据 ID 查询病历
     */
    HisMedicalRecord getMedicalRecordById(Long id, Long currentUserId);

    /**
     * 根据病历编号查询病历
     */
    HisMedicalRecord getMedicalRecordByNumber(String recordNumber, Long currentUserId);

    /**
     * 搜索病历列表
     */
    Page<HisMedicalRecord> searchMedicalRecords(HisMedicalRecordSearchRequest request, Long merchantId, Long currentUserId);

    /**
     * 根据宠物 ID 查询病历列表
     */
    List<HisMedicalRecord> getMedicalRecordsByPetId(Long petId, Long currentUserId);

    /**
     * 删除病历
     */
    void deleteMedicalRecord(Long id, Long currentUserId);

    /**
     * 归档病历
     */
    void archiveMedicalRecord(Long id, Long currentUserId);

    /**
     * 批量归档病历
     */
    void batchArchiveMedicalRecords(List<Long> ids, Long currentUserId);

    /**
     * 取消归档病历
     */
    void unarchiveMedicalRecord(Long id, Long currentUserId);

    /**
     * 完成病历
     */
    void completeMedicalRecord(Long id, Long currentUserId);

    /**
     * 获取待归档病历列表
     */
    List<HisMedicalRecord> getPendingArchiveRecords(Long merchantId, Integer daysThreshold);

    /**
     * 上传病历附件
     */
    HisMedicalRecordAttachment uploadAttachment(Long medicalRecordId, HisMedicalRecordAttachmentRequest request, Long currentUserId);

    /**
     * 获取病历附件列表
     */
    List<HisMedicalRecordAttachment> getAttachments(Long medicalRecordId, Long currentUserId);

    /**
     * 删除病历附件
     */
    void deleteAttachment(Long attachmentId, Long currentUserId);

    /**
     * 授予病历访问权限
     */
    HisMedicalRecordPermission grantPermission(Long medicalRecordId, HisMedicalRecordPermissionRequest request, Long currentUserId);

    /**
     * 撤销病历访问权限
     */
    void revokePermission(Long medicalRecordId, Long userId, Long currentUserId);

    /**
     * 获取病历权限列表
     */
    List<HisMedicalRecordPermission> getPermissions(Long medicalRecordId, Long currentUserId);

    /**
     * 检查用户是否有病历访问权限
     */
    boolean hasPermission(Long medicalRecordId, Long userId, String permissionType);

    /**
     * 同步病历数据（用于多机构数据同步）
     */
    void syncMedicalRecord(HisMedicalRecord record, Long targetMerchantId);
}
