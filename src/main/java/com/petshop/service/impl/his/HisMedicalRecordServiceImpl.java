package com.petshop.service.impl.his;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.his.*;
import com.petshop.entity.his.*;
import com.petshop.entity.Merchant;
import com.petshop.entity.Pet;
import com.petshop.entity.User;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.his.*;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.PetMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.service.his.HisMedicalRecordService;
import com.petshop.service.FileUploadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

/**
 * HIS 病历服务实现类
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class HisMedicalRecordServiceImpl implements HisMedicalRecordService {

    private final HisMedicalRecordMapper medicalRecordMapper;
    private final HisMedicalRecordAttachmentMapper attachmentMapper;
    private final HisMedicalRecordPermissionMapper permissionMapper;
    private final HisMedicalRecordDetailMapper medicalRecordDetailMapper;
    private final HisPrescriptionMapper prescriptionMapper;
    private final HisPrescriptionItemMapper prescriptionItemMapper;
    private final HisDiagnosisResultMapper diagnosisResultMapper;
    private final HisExaminationApplicationMapper examinationApplicationMapper;
    private final HisExaminationResultMapper examinationResultMapper;
    private final PetMapper petMapper;
    private final UserMapper userMapper;
    private final MerchantMapper merchantMapper;
    private final FileUploadService fileUploadService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecord createMedicalRecord(HisMedicalRecordCreateRequest request, Long merchantId, Long currentUserId) {
        // 获取宠物信息
        Pet pet = petMapper.selectById(request.getPetId());
        if (pet == null) {
            throw new BusinessException("宠物不存在");
        }

        // 获取宠物主人信息
        User owner = userMapper.selectById(pet.getUserId());
        if (owner == null) {
            throw new BusinessException("宠物主人不存在");
        }

        // 生成病历编号
        String recordNumber = generateRecordNumber(merchantId);

        // 创建病历
        HisMedicalRecord record = new HisMedicalRecord();
        record.setRecordNumber(recordNumber);
        record.setMerchantId(merchantId);
        record.setPetId(request.getPetId());
        record.setPetName(pet.getName());
        record.setPetType(pet.getType());
        record.setPetBreed(pet.getBreed());
        record.setPetAge(pet.getAge());
        record.setPetWeight(pet.getWeight() != null ? BigDecimal.valueOf(pet.getWeight()) : null);
        record.setPetGender(pet.getGender());
        record.setOwnerId(pet.getUserId() != null ? pet.getUserId().longValue() : null);
        record.setOwnerName(owner.getUsername());
        record.setOwnerPhone(owner.getPhone());
        record.setDoctorId(request.getDoctorId());
        
        // 设置医生姓名（这里假设医生是商家用户，实际项目中可能需要从员工表查询）
        record.setDoctorName("医生");
        
        record.setDepartment(request.getDepartment());
        record.setRecordType(request.getRecordType());
        record.setUrgencyLevel(request.getUrgencyLevel());
        record.setChiefComplaint(request.getChiefComplaint());
        record.setPresentIllness(request.getPresentIllness());
        record.setPastHistory(request.getPastHistory());
        record.setPhysicalExamination(request.getPhysicalExamination());
        record.setPreliminaryDiagnosis(request.getPreliminaryDiagnosis());
        record.setDiagnosisCode(request.getDiagnosisCode());
        record.setTreatmentPlan(request.getTreatmentPlan());
        record.setMedicalAdvice(request.getMedicalAdvice());
        record.setStatus("in_progress");
        record.setIsArchived(false);
        record.setCreatedBy(currentUserId);
        record.setUpdatedBy(currentUserId);

        medicalRecordMapper.insert(record);
        log.info("创建病历成功，病历编号：{}", recordNumber);

        return record;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecord updateMedicalRecord(Long id, HisMedicalRecordUpdateRequest request, Long currentUserId) {
        HisMedicalRecord record = medicalRecordMapper.selectById(id);
        if (record == null) {
            throw new BusinessException("病历不存在");
        }

        if ("archived".equals(record.getStatus())) {
            throw new BusinessException("已归档病历不能修改");
        }

        BeanUtils.copyProperties(request, record, "id", "recordNumber", "merchantId", "petId", 
            "petName", "petType", "petBreed", "petAge", "petWeight", "petGender",
            "ownerId", "ownerName", "ownerPhone", "doctorId", "doctorName", 
            "department", "recordType", "urgencyLevel", "createdAt", "createdBy");

        record.setUpdatedBy(currentUserId);
        record.setUpdatedAt(LocalDateTime.now());

        // 如果状态改为 completed，设置确诊诊断
        if ("completed".equals(request.getStatus()) && request.getConfirmedDiagnosis() != null) {
            record.setConfirmedDiagnosis(request.getConfirmedDiagnosis());
        }

        medicalRecordMapper.updateById(record);
        log.info("更新病历成功，病历 ID：{}", id);

        return record;
    }

    @Override
    public HisMedicalRecord getMedicalRecordById(Long id, Long currentUserId) {
        HisMedicalRecord record = medicalRecordMapper.selectById(id);
        if (record == null) {
            throw new BusinessException("病历不存在");
        }

        // 检查权限
        if (!hasPermission(id, currentUserId, "read")) {
            throw new BusinessException("无权限访问该病历");
        }

        return record;
    }

    @Override
    public HisMedicalRecord getMedicalRecordByNumber(String recordNumber, Long currentUserId) {
        HisMedicalRecord record = medicalRecordMapper.selectByRecordNumber(recordNumber);
        if (record == null) {
            throw new BusinessException("病历不存在");
        }

        // 检查权限
        if (!hasPermission(record.getId(), currentUserId, "read")) {
            throw new BusinessException("无权限访问该病历");
        }

        return record;
    }

    @Override
    public Page<HisMedicalRecord> searchMedicalRecords(HisMedicalRecordSearchRequest request, Long merchantId, Long currentUserId) {
        Page<HisMedicalRecord> page = new Page<>(request.getPageNum(), request.getPageSize());
        
        List<HisMedicalRecord> records = medicalRecordMapper.searchMedicalRecords(
            merchantId,
            request.getKeyword(),
            request.getPetName(),
            request.getOwnerName(),
            request.getDiagnosis(),
            request.getStartTime(),
            request.getEndTime(),
            request.getStatus()
        );

        page.setRecords(records);
        page.setTotal(records.size());
        
        return page;
    }

    @Override
    public List<HisMedicalRecord> getMedicalRecordsByPetId(Long petId, Long currentUserId) {
        return medicalRecordMapper.selectByPetId(petId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteMedicalRecord(Long id, Long currentUserId) {
        HisMedicalRecord record = medicalRecordMapper.selectById(id);
        if (record == null) {
            throw new BusinessException("病历不存在");
        }

        if ("archived".equals(record.getStatus())) {
            throw new BusinessException("已归档病历不能删除");
        }

        // 逻辑删除
        medicalRecordMapper.deleteById(id);
        log.info("删除病历成功，病历 ID：{}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void archiveMedicalRecord(Long id, Long currentUserId) {
        HisMedicalRecord record = medicalRecordMapper.selectById(id);
        if (record == null) {
            throw new BusinessException("病历不存在");
        }

        if (!"completed".equals(record.getStatus())) {
            throw new BusinessException("只有已完成的病历才能归档");
        }

        record.setIsArchived(true);
        record.setStatus("archived");
        record.setArchivedAt(LocalDateTime.now());
        record.setUpdatedBy(currentUserId);
        record.setUpdatedAt(LocalDateTime.now());

        medicalRecordMapper.updateById(record);
        log.info("归档病历成功，病历 ID：{}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchArchiveMedicalRecords(List<Long> ids, Long currentUserId) {
        LocalDateTime now = LocalDateTime.now();
        medicalRecordMapper.batchArchive(ids, now);
        log.info("批量归档病历成功，数量：{}", ids.size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void unarchiveMedicalRecord(Long id, Long currentUserId) {
        HisMedicalRecord record = medicalRecordMapper.selectById(id);
        if (record == null) {
            throw new BusinessException("病历不存在");
        }

        record.setIsArchived(false);
        record.setStatus("completed");
        record.setUpdatedBy(currentUserId);
        record.setUpdatedAt(LocalDateTime.now());

        medicalRecordMapper.updateById(record);
        log.info("取消归档病历成功，病历 ID：{}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeMedicalRecord(Long id, Long currentUserId) {
        HisMedicalRecord record = medicalRecordMapper.selectById(id);
        if (record == null) {
            throw new BusinessException("病历不存在");
        }

        record.setStatus("completed");
        record.setUpdatedBy(currentUserId);
        record.setUpdatedAt(LocalDateTime.now());

        medicalRecordMapper.updateById(record);
        log.info("完成病历成功，病历 ID：{}", id);
    }

    @Override
    public List<HisMedicalRecord> getPendingArchiveRecords(Long merchantId, Integer daysThreshold) {
        return medicalRecordMapper.selectPendingArchive(merchantId, daysThreshold);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecordAttachment uploadAttachment(Long medicalRecordId, 
                                                        HisMedicalRecordAttachmentRequest request, 
                                                        Long currentUserId) {
        HisMedicalRecord record = medicalRecordMapper.selectById(medicalRecordId);
        if (record == null) {
            throw new BusinessException("病历不存在");
        }

        HisMedicalRecordAttachment attachment = new HisMedicalRecordAttachment();
        attachment.setMedicalRecordId(medicalRecordId);
        attachment.setAttachmentType(request.getAttachmentType());
        attachment.setDescription(request.getDescription());
        attachment.setUploadedBy(currentUserId);
        attachment.setUploadedAt(LocalDateTime.now());

        // 处理文件上传
        if (request.getFile() != null) {
            try {
                MultipartFile file = request.getFile();
                String filePath = fileUploadService.uploadFile(file, "medical-record/" + medicalRecordId);
                attachment.setFileName(file.getOriginalFilename());
                attachment.setFilePath(filePath);
                attachment.setFileSize(file.getSize());
                attachment.setMimeType(file.getContentType());
            } catch (IOException e) {
                throw new BusinessException("文件上传失败：" + e.getMessage());
            }
        } else if (request.getFileUrl() != null) {
            attachment.setFileName(request.getFileUrl().substring(request.getFileUrl().lastIndexOf("/") + 1));
            attachment.setFilePath(request.getFileUrl());
        }

        attachmentMapper.insert(attachment);
        log.info("上传病历附件成功，附件 ID：{}", attachment.getId());

        return attachment;
    }

    @Override
    public List<HisMedicalRecordAttachment> getAttachments(Long medicalRecordId, Long currentUserId) {
        LambdaQueryWrapper<HisMedicalRecordAttachment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisMedicalRecordAttachment::getMedicalRecordId, medicalRecordId);
        return attachmentMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteAttachment(Long attachmentId, Long currentUserId) {
        HisMedicalRecordAttachment attachment = attachmentMapper.selectById(attachmentId);
        if (attachment == null) {
            throw new BusinessException("附件不存在");
        }

        attachmentMapper.deleteById(attachmentId);
        log.info("删除病历附件成功，附件 ID：{}", attachmentId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecordPermission grantPermission(Long medicalRecordId, 
                                                       HisMedicalRecordPermissionRequest request, 
                                                       Long currentUserId) {
        HisMedicalRecord record = medicalRecordMapper.selectById(medicalRecordId);
        if (record == null) {
            throw new BusinessException("病历不存在");
        }

        // 检查是否已存在权限
        HisMedicalRecordPermission existing = permissionMapper.checkPermission(
            medicalRecordId, request.getUserId(), request.getPermissionType());
        
        if (existing != null && existing.getIsValid()) {
            throw new BusinessException("该用户已拥有该权限");
        }

        HisMedicalRecordPermission permission = new HisMedicalRecordPermission();
        permission.setMedicalRecordId(medicalRecordId);
        permission.setUserId(request.getUserId());
        permission.setUserType(request.getUserType());
        permission.setPermissionType(request.getPermissionType());
        permission.setGrantedBy(currentUserId);
        permission.setGrantedAt(LocalDateTime.now());
        permission.setExpireAt(request.getExpireAt());
        permission.setIsValid(true);

        permissionMapper.insert(permission);
        log.info("授予病历权限成功，用户 ID：{}, 病历 ID：{}", request.getUserId(), medicalRecordId);

        return permission;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void revokePermission(Long medicalRecordId, Long userId, Long currentUserId) {
        permissionMapper.revokePermission(medicalRecordId, userId);
        log.info("撤销病历权限成功，用户 ID：{}, 病历 ID：{}", userId, medicalRecordId);
    }

    @Override
    public List<HisMedicalRecordPermission> getPermissions(Long medicalRecordId, Long currentUserId) {
        return permissionMapper.selectByMedicalRecordId(medicalRecordId);
    }

    @Override
    public boolean hasPermission(Long medicalRecordId, Long userId, String permissionType) {
        // 管理员拥有所有权限
        if ("admin".equals(permissionType)) {
            return true;
        }

        HisMedicalRecordPermission permission = permissionMapper.checkPermission(
            medicalRecordId, userId, permissionType);
        
        if (permission == null || !permission.getIsValid()) {
            return false;
        }

        // 检查是否过期
        if (permission.getExpireAt() != null && permission.getExpireAt().isBefore(LocalDateTime.now())) {
            return false;
        }

        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void syncMedicalRecord(HisMedicalRecord record, Long targetMerchantId) {
        // 创建新的病历记录（用于多机构同步）
        record.setId(null);
        record.setMerchantId(targetMerchantId);
        record.setRecordNumber(generateRecordNumber(targetMerchantId));
        record.setCreatedAt(LocalDateTime.now());
        record.setUpdatedAt(LocalDateTime.now());
        
        medicalRecordMapper.insert(record);
        log.info("同步病历成功，目标商家 ID：{}, 新病历 ID：{}", targetMerchantId, record.getId());
    }

    @Override
    public HisMedicalRecordPrintData preparePrintData(Long medicalRecordId, 
                                                       HisMedicalRecordPrintRequest request, 
                                                       Long currentUserId) {
        HisMedicalRecord record = getMedicalRecordById(medicalRecordId, currentUserId);
        
        HisMedicalRecordPrintData printData = new HisMedicalRecordPrintData();
        printData.setMedicalRecord(record);
        printData.setPrintFormat(request.getPrintFormat());
        printData.setPaperSize(request.getPaperSize());
        printData.setOrientation(request.getOrientation());
        printData.setCopies(request.getCopies());
        printData.setPrintTime(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));

        if (request.getIncludePrescription()) {
            List<HisPrescription> prescriptions = prescriptionMapper.selectByMedicalRecordId(medicalRecordId);
            printData.setPrescriptions(prescriptions);
            
            if (!prescriptions.isEmpty()) {
                List<HisPrescriptionItem> items = prescriptionItemMapper.selectByMedicalRecordId(medicalRecordId);
                printData.setPrescriptionItems(items);
            }
        }

        if (request.getIncludeDiagnosis()) {
            List<HisDiagnosisResult> diagnosisResults = diagnosisResultMapper.selectByMedicalRecordId(medicalRecordId);
            printData.setDiagnosisResults(diagnosisResults);
        }

        if (request.getIncludeExamination()) {
            List<HisExaminationApplication> applications = examinationApplicationMapper.selectByMedicalRecordId(medicalRecordId);
            printData.setExaminationApplications(applications);
            
            if (!applications.isEmpty()) {
                List<HisExaminationResult> results = examinationResultMapper.selectByMedicalRecordId(medicalRecordId);
                printData.setExaminationResults(results);
            }
        }

        if (request.getIncludeAttachments()) {
            List<HisMedicalRecordAttachment> attachments = getAttachments(medicalRecordId, currentUserId);
            printData.setAttachments(attachments);
        }

        List<HisMedicalRecordDetail> details = getMedicalRecordDetails(medicalRecordId, currentUserId);
        printData.setMedicalRecordDetails(details);

        return printData;
    }

    @Override
    public List<HisMedicalRecordDetail> getMedicalRecordDetails(Long medicalRecordId, Long currentUserId) {
        HisMedicalRecord record = getMedicalRecordById(medicalRecordId, currentUserId);
        return medicalRecordDetailMapper.selectByMedicalRecordId(medicalRecordId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecordDetail addMedicalRecordDetail(Long medicalRecordId, 
                                                          HisMedicalRecordDetail detail, 
                                                          Long currentUserId) {
        HisMedicalRecord record = getMedicalRecordById(medicalRecordId, currentUserId);
        
        detail.setMedicalRecordId(medicalRecordId);
        detail.setCreatedBy(currentUserId);
        detail.setUpdatedBy(currentUserId);
        
        medicalRecordDetailMapper.insert(detail);
        log.info("添加病历明细成功，明细 ID：{}", detail.getId());
        
        return detail;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchAddMedicalRecordDetails(Long medicalRecordId, 
                                              List<HisMedicalRecordDetail> details, 
                                              Long currentUserId) {
        HisMedicalRecord record = getMedicalRecordById(medicalRecordId, currentUserId);
        
        for (HisMedicalRecordDetail detail : details) {
            detail.setMedicalRecordId(medicalRecordId);
            detail.setCreatedBy(currentUserId);
            detail.setUpdatedBy(currentUserId);
        }
        
        medicalRecordDetailMapper.batchInsert(details);
        log.info("批量添加病历明细成功，数量：{}", details.size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HisMedicalRecordDetail updateMedicalRecordDetail(Long detailId, 
                                                             HisMedicalRecordDetail detail, 
                                                             Long currentUserId) {
        HisMedicalRecordDetail existingDetail = medicalRecordDetailMapper.selectById(detailId);
        if (existingDetail == null) {
            throw new BusinessException("病历明细不存在");
        }

        HisMedicalRecord record = getMedicalRecordById(existingDetail.getMedicalRecordId(), currentUserId);
        
        BeanUtils.copyProperties(detail, existingDetail, "id", "medicalRecordId", "createdAt", "createdBy");
        existingDetail.setUpdatedBy(currentUserId);
        existingDetail.setUpdatedAt(LocalDateTime.now());
        
        medicalRecordDetailMapper.updateById(existingDetail);
        log.info("更新病历明细成功，明细 ID：{}", detailId);
        
        return existingDetail;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteMedicalRecordDetail(Long detailId, Long currentUserId) {
        HisMedicalRecordDetail detail = medicalRecordDetailMapper.selectById(detailId);
        if (detail == null) {
            throw new BusinessException("病历明细不存在");
        }

        HisMedicalRecord record = getMedicalRecordById(detail.getMedicalRecordId(), currentUserId);
        
        medicalRecordDetailMapper.deleteById(detailId);
        log.info("删除病历明细成功，明细 ID：{}", detailId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void syncMedicalRecordToUser(Long medicalRecordId, 
                                         HisMedicalRecordSyncRequest request, 
                                         Long currentUserId) {
        HisMedicalRecord record = getMedicalRecordById(medicalRecordId, currentUserId);
        
        Long ownerId = record.getOwnerId();
        if (ownerId == null) {
            throw new BusinessException("病历未关联用户");
        }

        log.info("同步病历至用户端，病历 ID：{}, 用户 ID: {}", medicalRecordId, ownerId);
    }

    /**
     * 生成病历编号
     */
    private String generateRecordNumber(Long merchantId) {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String uuid = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "MR" + merchantId + dateStr + uuid;
    }
}
