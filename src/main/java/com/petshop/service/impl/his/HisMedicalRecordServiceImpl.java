package com.petshop.service.impl.his;

import com.petshop.dto.his.HisMedicalRecordPrintData;
import com.petshop.entity.his.HisMedicalRecord;
import com.petshop.entity.his.HisMedicalRecordAttachment;
import com.petshop.entity.his.HisMedicalRecordDetail;
import com.petshop.entity.his.HisMedicalRecordPermission;
import com.petshop.mapper.his.HisMedicalRecordAttachmentMapper;
import com.petshop.mapper.his.HisMedicalRecordDetailMapper;
import com.petshop.mapper.his.HisMedicalRecordMapper;
import com.petshop.mapper.his.HisMedicalRecordPermissionMapper;
import com.petshop.service.impl.his.HisMedicalRecordServiceImpl;


import com.petshop.dto.his.HisMedicalRecordAttachmentRequest;
import com.petshop.dto.his.HisMedicalRecordCreateRequest;
import com.petshop.dto.his.HisMedicalRecordPermissionRequest;
import com.petshop.dto.his.HisMedicalRecordPrintRequest;
import com.petshop.dto.his.HisMedicalRecordSearchRequest;
import com.petshop.dto.his.HisMedicalRecordSyncRequest;
import com.petshop.dto.his.HisMedicalRecordUpdateRequest;


import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.his.*;
import com.petshop.entity.his.*;
import com.petshop.mapper.his.*;
import com.petshop.service.his.HisMedicalRecordService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class HisMedicalRecordServiceImpl implements HisMedicalRecordService {

    @Autowired
    private HisMedicalRecordMapper hisMedicalRecordMapper;

    @Autowired
    private HisMedicalRecordAttachmentMapper hisMedicalRecordAttachmentMapper;

    @Autowired
    private HisMedicalRecordPermissionMapper hisMedicalRecordPermissionMapper;

    @Autowired
    private HisMedicalRecordDetailMapper hisMedicalRecordDetailMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecord createMedicalRecord(HisMedicalRecordCreateRequest request, Long merchantId, Long currentUserId) {
        HisMedicalRecord record = new HisMedicalRecord();
        BeanUtils.copyProperties(request, record);
        
        record.setMerchantId(merchantId);
        record.setRecordNumber(generateRecordNumber());
        record.setStatus("draft");
        record.setCreatedBy(currentUserId);
        record.setCreatedAt(LocalDateTime.now());
        record.setUpdatedBy(currentUserId);
        record.setUpdatedAt(LocalDateTime.now());
        
        hisMedicalRecordMapper.insert(record);
        return record;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecord updateMedicalRecord(Long id, HisMedicalRecordUpdateRequest request, Long currentUserId) {
        HisMedicalRecord record = hisMedicalRecordMapper.selectById(id);
        if (record == null) {
            throw new RuntimeException("病历不存在");
        }
        
        BeanUtils.copyProperties(request, record);
        record.setUpdatedBy(currentUserId);
        record.setUpdatedAt(LocalDateTime.now());
        
        hisMedicalRecordMapper.updateById(record);
        return record;
    }

    @Override
    public HisMedicalRecord getMedicalRecordById(Long id, Long currentUserId) {
        return hisMedicalRecordMapper.selectById(id);
    }

    @Override
    public HisMedicalRecord getMedicalRecordByNumber(String recordNumber, Long currentUserId) {
        LambdaQueryWrapper<HisMedicalRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisMedicalRecord::getRecordNumber, recordNumber);
        return hisMedicalRecordMapper.selectOne(wrapper);
    }

    @Override
    public Page<HisMedicalRecord> searchMedicalRecords(HisMedicalRecordSearchRequest request, Long merchantId, Long currentUserId) {
        Page<HisMedicalRecord> page = new Page<>(request.getPage(), request.getSize());
        LambdaQueryWrapper<HisMedicalRecord> wrapper = new LambdaQueryWrapper<>();
        
        wrapper.eq(HisMedicalRecord::getMerchantId, merchantId);
        
        if (request.getPetId() != null) {
            wrapper.eq(HisMedicalRecord::getPetId, request.getPetId());
        }
        if (request.getDoctorId() != null) {
            wrapper.eq(HisMedicalRecord::getDoctorId, request.getDoctorId());
        }
        if (request.getStatus() != null && !request.getStatus().isEmpty()) {
            wrapper.eq(HisMedicalRecord::getStatus, request.getStatus());
        }
        if (request.getRecordType() != null && !request.getRecordType().isEmpty()) {
            wrapper.eq(HisMedicalRecord::getRecordType, request.getRecordType());
        }
        if (request.getStartDate() != null && request.getEndDate() != null) {
            wrapper.ge(HisMedicalRecord::getCreatedAt, request.getStartDate())
                    .le(HisMedicalRecord::getCreatedAt, request.getEndDate());
        }
        
        wrapper.orderByDesc(HisMedicalRecord::getCreatedAt);
        return hisMedicalRecordMapper.selectPage(page, wrapper);
    }

    @Override
    public List<HisMedicalRecord> getMedicalRecordsByPetId(Long petId, Long currentUserId) {
        LambdaQueryWrapper<HisMedicalRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisMedicalRecord::getPetId, petId)
                .orderByDesc(HisMedicalRecord::getCreatedAt);
        return hisMedicalRecordMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteMedicalRecord(Long id, Long currentUserId) {
        HisMedicalRecord record = hisMedicalRecordMapper.selectById(id);
        if (record != null) {
            hisMedicalRecordMapper.deleteById(id);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void archiveMedicalRecord(Long id, Long currentUserId) {
        HisMedicalRecord record = hisMedicalRecordMapper.selectById(id);
        if (record != null && !"archived".equals(record.getStatus())) {
            record.setStatus("archived");
            record.setIsArchived(true);
            record.setArchivedAt(LocalDateTime.now());
            record.setUpdatedBy(currentUserId);
            record.setUpdatedAt(LocalDateTime.now());
            hisMedicalRecordMapper.updateById(record);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchArchiveMedicalRecords(List<Long> ids, Long currentUserId) {
        for (Long id : ids) {
            archiveMedicalRecord(id, currentUserId);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void unarchiveMedicalRecord(Long id, Long currentUserId) {
        HisMedicalRecord record = hisMedicalRecordMapper.selectById(id);
        if (record != null && record.getIsArchived()) {
            record.setIsArchived(false);
            record.setArchivedAt(null);
            record.setUpdatedBy(currentUserId);
            record.setUpdatedAt(LocalDateTime.now());
            hisMedicalRecordMapper.updateById(record);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeMedicalRecord(Long id, Long currentUserId) {
        HisMedicalRecord record = hisMedicalRecordMapper.selectById(id);
        if (record != null && "in_progress".equals(record.getStatus())) {
            record.setStatus("completed");
            record.setUpdatedBy(currentUserId);
            record.setUpdatedAt(LocalDateTime.now());
            hisMedicalRecordMapper.updateById(record);
        }
    }

    @Override
    public List<HisMedicalRecord> getPendingArchiveRecords(Long merchantId, Integer daysThreshold) {
        LocalDateTime thresholdDate = LocalDateTime.now().minusDays(daysThreshold);
        LambdaQueryWrapper<HisMedicalRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisMedicalRecord::getMerchantId, merchantId)
                .eq(HisMedicalRecord::getStatus, "completed")
                .eq(HisMedicalRecord::getIsArchived, false)
                .le(HisMedicalRecord::getCreatedAt, thresholdDate);
        return hisMedicalRecordMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecordAttachment uploadAttachment(Long medicalRecordId, HisMedicalRecordAttachmentRequest request, Long currentUserId) {
        HisMedicalRecordAttachment attachment = new HisMedicalRecordAttachment();
        attachment.setMedicalRecordId(medicalRecordId);
        attachment.setFileName(request.getFileName());
        attachment.setFileType(request.getFileType());
        attachment.setFileSize(request.getFileSize());
        attachment.setFileUrl(request.getFileUrl());
        attachment.setUploadedBy(currentUserId);
        attachment.setUploadedAt(LocalDateTime.now());
        
        hisMedicalRecordAttachmentMapper.insert(attachment);
        return attachment;
    }

    @Override
    public List<HisMedicalRecordAttachment> getAttachments(Long medicalRecordId, Long currentUserId) {
        LambdaQueryWrapper<HisMedicalRecordAttachment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisMedicalRecordAttachment::getMedicalRecordId, medicalRecordId)
                .orderByAsc(HisMedicalRecordAttachment::getUploadedAt);
        return hisMedicalRecordAttachmentMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteAttachment(Long attachmentId, Long currentUserId) {
        hisMedicalRecordAttachmentMapper.deleteById(attachmentId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecordPermission grantPermission(Long medicalRecordId, HisMedicalRecordPermissionRequest request, Long currentUserId) {
        HisMedicalRecordPermission permission = new HisMedicalRecordPermission();
        permission.setMedicalRecordId(medicalRecordId);
        permission.setUserId(request.getUserId());
        permission.setPermissionType(request.getPermissionType());
        permission.setGrantedBy(currentUserId);
        permission.setGrantedAt(LocalDateTime.now());
        
        hisMedicalRecordPermissionMapper.insert(permission);
        return permission;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void revokePermission(Long medicalRecordId, Long userId, Long currentUserId) {
        LambdaQueryWrapper<HisMedicalRecordPermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisMedicalRecordPermission::getMedicalRecordId, medicalRecordId)
                .eq(HisMedicalRecordPermission::getUserId, userId);
        hisMedicalRecordPermissionMapper.delete(wrapper);
    }

    @Override
    public List<HisMedicalRecordPermission> getPermissions(Long medicalRecordId, Long currentUserId) {
        LambdaQueryWrapper<HisMedicalRecordPermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisMedicalRecordPermission::getMedicalRecordId, medicalRecordId);
        return hisMedicalRecordPermissionMapper.selectList(wrapper);
    }

    @Override
    public boolean hasPermission(Long medicalRecordId, Long userId, String permissionType) {
        LambdaQueryWrapper<HisMedicalRecordPermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisMedicalRecordPermission::getMedicalRecordId, medicalRecordId)
                .eq(HisMedicalRecordPermission::getUserId, userId)
                .eq(HisMedicalRecordPermission::getPermissionType, permissionType);
        return hisMedicalRecordPermissionMapper.selectCount(wrapper) > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void syncMedicalRecord(HisMedicalRecord record, Long targetMerchantId) {
        record.setId(null);
        record.setMerchantId(targetMerchantId);
        record.setRecordNumber(generateRecordNumber());
        record.setCreatedAt(LocalDateTime.now());
        record.setUpdatedAt(LocalDateTime.now());
        hisMedicalRecordMapper.insert(record);
    }

    @Override
    public HisMedicalRecordPrintData preparePrintData(Long medicalRecordId, HisMedicalRecordPrintRequest request, Long currentUserId) {
        HisMedicalRecord record = hisMedicalRecordMapper.selectById(medicalRecordId);
        if (record == null) {
            return null;
        }
        
        HisMedicalRecordPrintData printData = new HisMedicalRecordPrintData();
        printData.setRecord(record);
        
        List<HisMedicalRecordAttachment> attachments = getAttachments(medicalRecordId, currentUserId);
        printData.setAttachments(attachments);
        
        List<HisMedicalRecordDetail> details = getMedicalRecordDetails(medicalRecordId, currentUserId);
        printData.setDetails(details);
        
        return printData;
    }

    @Override
    public List<HisMedicalRecordDetail> getMedicalRecordDetails(Long medicalRecordId, Long currentUserId) {
        LambdaQueryWrapper<HisMedicalRecordDetail> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisMedicalRecordDetail::getMedicalRecordId, medicalRecordId)
                .orderByAsc(HisMedicalRecordDetail::getDetailOrder);
        return hisMedicalRecordDetailMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecordDetail addMedicalRecordDetail(Long medicalRecordId, HisMedicalRecordDetail detail, Long currentUserId) {
        detail.setMedicalRecordId(medicalRecordId);
        detail.setCreatedBy(currentUserId);
        detail.setCreatedAt(LocalDateTime.now());
        detail.setUpdatedBy(currentUserId);
        detail.setUpdatedAt(LocalDateTime.now());
        
        hisMedicalRecordDetailMapper.insert(detail);
        return detail;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchAddMedicalRecordDetails(Long medicalRecordId, List<HisMedicalRecordDetail> details, Long currentUserId) {
        for (HisMedicalRecordDetail detail : details) {
            addMedicalRecordDetail(medicalRecordId, detail, currentUserId);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecordDetail updateMedicalRecordDetail(Long detailId, HisMedicalRecordDetail detail, Long currentUserId) {
        HisMedicalRecordDetail existingDetail = hisMedicalRecordDetailMapper.selectById(detailId);
        if (existingDetail != null) {
            BeanUtils.copyProperties(detail, existingDetail);
            existingDetail.setUpdatedBy(currentUserId);
            existingDetail.setUpdatedAt(LocalDateTime.now());
            hisMedicalRecordDetailMapper.updateById(existingDetail);
        }
        return existingDetail;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteMedicalRecordDetail(Long detailId, Long currentUserId) {
        hisMedicalRecordDetailMapper.deleteById(detailId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void syncMedicalRecordToUser(Long medicalRecordId, HisMedicalRecordSyncRequest request, Long currentUserId) {
        // 实现病历同步至用户端的逻辑
        // 这里可以根据具体需求实现推送通知等功能
    }

    private String generateRecordNumber() {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = String.valueOf((int)((Math.random() * 9000) + 1000));
        return "MR" + timestamp + random;
    }
}
