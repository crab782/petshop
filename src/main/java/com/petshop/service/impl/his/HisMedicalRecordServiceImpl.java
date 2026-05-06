package com.petshop.service.impl.his;

import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;

@Service
public class HisMedicalRecordServiceImpl implements HisMedicalRecordService {

    @Override
    public HisMedicalRecord createMedicalRecord(HisMedicalRecordCreateRequest request, Long merchantId, Long currentUserId) {
        return null;
    }

    @Override
    public HisMedicalRecord updateMedicalRecord(Long id, HisMedicalRecordUpdateRequest request, Long currentUserId) {
        return null;
    }

    @Override
    public HisMedicalRecord getMedicalRecordById(Long id, Long currentUserId) {
        return null;
    }

    @Override
    public HisMedicalRecord getMedicalRecordByNumber(String recordNumber, Long currentUserId) {
        return null;
    }

    @Override
    public Page<HisMedicalRecord> searchMedicalRecords(HisMedicalRecordSearchRequest request, Long merchantId, Long currentUserId) {
        return new Page<>();
    }

    @Override
    public List<HisMedicalRecord> getMedicalRecordsByPetId(Long petId, Long currentUserId) {
        return List.of();
    }

    @Override
    public void deleteMedicalRecord(Long id, Long currentUserId) {
        // TODO: implement
    }

    @Override
    public void archiveMedicalRecord(Long id, Long currentUserId) {
        // TODO: implement
    }

    @Override
    public void batchArchiveMedicalRecords(List<Long> ids, Long currentUserId) {
        // TODO: implement
    }

    @Override
    public void unarchiveMedicalRecord(Long id, Long currentUserId) {
        // TODO: implement
    }

    @Override
    public void completeMedicalRecord(Long id, Long currentUserId) {
        // TODO: implement
    }

    @Override
    public List<HisMedicalRecord> getPendingArchiveRecords(Long merchantId, Integer daysThreshold) {
        return List.of();
    }

    @Override
    public HisMedicalRecordAttachment uploadAttachment(Long medicalRecordId, HisMedicalRecordAttachmentRequest request, Long currentUserId) {
        return null;
    }

    @Override
    public List<HisMedicalRecordAttachment> getAttachments(Long medicalRecordId, Long currentUserId) {
        return List.of();
    }

    @Override
    public void deleteAttachment(Long attachmentId, Long currentUserId) {
        // TODO: implement
    }

    @Override
    public HisMedicalRecordPermission grantPermission(Long medicalRecordId, HisMedicalRecordPermissionRequest request, Long currentUserId) {
        return null;
    }

    @Override
    public void revokePermission(Long medicalRecordId, Long userId, Long currentUserId) {
        // TODO: implement
    }

    @Override
    public List<HisMedicalRecordPermission> getPermissions(Long medicalRecordId, Long currentUserId) {
        return List.of();
    }

    @Override
    public boolean hasPermission(Long medicalRecordId, Long userId, String permissionType) {
        return false;
    }

    @Override
    public void syncMedicalRecord(HisMedicalRecord record, Long targetMerchantId) {
        // TODO: implement
    }

    @Override
    public HisMedicalRecordPrintData preparePrintData(Long medicalRecordId, HisMedicalRecordPrintRequest request, Long currentUserId) {
        return null;
    }

    @Override
    public List<HisMedicalRecordDetail> getMedicalRecordDetails(Long medicalRecordId, Long currentUserId) {
        return List.of();
    }

    @Override
    public HisMedicalRecordDetail addMedicalRecordDetail(Long medicalRecordId, HisMedicalRecordDetail detail, Long currentUserId) {
        return null;
    }

    @Override
    public void batchAddMedicalRecordDetails(Long medicalRecordId, List<HisMedicalRecordDetail> details, Long currentUserId) {
        // TODO: implement
    }

    @Override
    public HisMedicalRecordDetail updateMedicalRecordDetail(Long detailId, HisMedicalRecordDetail detail, Long currentUserId) {
        return null;
    }

    @Override
    public void deleteMedicalRecordDetail(Long detailId, Long currentUserId) {
        // TODO: implement
    }

    @Override
    public void syncMedicalRecordToUser(Long medicalRecordId, HisMedicalRecordSyncRequest request, Long currentUserId) {
        // TODO: implement
    }
}
