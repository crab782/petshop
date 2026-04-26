package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.MedicalRecord;
import com.petshop.entity.MedicalRecordAttachment;
import com.petshop.entity.MedicalRecordTemplate;
import com.petshop.mapper.MedicalRecordAttachmentMapper;
import com.petshop.mapper.MedicalRecordMapper;
import com.petshop.mapper.MedicalRecordTemplateMapper;
import com.petshop.service.MedicalRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MedicalRecordServiceImpl implements MedicalRecordService {

    @Autowired
    private MedicalRecordMapper medicalRecordMapper;

    @Autowired
    private MedicalRecordAttachmentMapper medicalRecordAttachmentMapper;

    @Autowired
    private MedicalRecordTemplateMapper medicalRecordTemplateMapper;

    @Override
    @Transactional
    public MedicalRecord create(MedicalRecord medicalRecord) {
        if (medicalRecord.getStatus() == null) {
            medicalRecord.setStatus("draft");
        }
        medicalRecord.setCreatedAt(LocalDateTime.now());
        medicalRecord.setUpdatedAt(LocalDateTime.now());
        medicalRecordMapper.insert(medicalRecord);
        return medicalRecord;
    }

    @Override
    public MedicalRecord getById(Integer id) {
        MedicalRecord record = medicalRecordMapper.selectById(id);
        if (record != null) {
            List<MedicalRecordAttachment> attachments = medicalRecordAttachmentMapper.selectByRecordId(id);
            record.setAttachments(attachments);
        }
        return record;
    }

    @Override
    @Transactional
    public MedicalRecord update(MedicalRecord medicalRecord) {
        MedicalRecord existingRecord = medicalRecordMapper.selectById(medicalRecord.getId());
        if (existingRecord == null) {
            throw new RuntimeException("病历记录不存在");
        }
        medicalRecord.setUpdatedAt(LocalDateTime.now());
        medicalRecordMapper.updateById(medicalRecord);
        return medicalRecordMapper.selectById(medicalRecord.getId());
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        MedicalRecord record = medicalRecordMapper.selectById(id);
        if (record == null) {
            throw new RuntimeException("病历记录不存在");
        }
        List<MedicalRecordAttachment> attachments = medicalRecordAttachmentMapper.selectByRecordId(id);
        for (MedicalRecordAttachment attachment : attachments) {
            medicalRecordAttachmentMapper.deleteById(attachment.getId());
        }
        medicalRecordMapper.deleteById(id);
    }

    @Override
    public IPage<MedicalRecord> getByPetId(Integer petId, Page<MedicalRecord> page) {
        IPage<MedicalRecord> result = medicalRecordMapper.selectPage(page,
                new LambdaQueryWrapper<MedicalRecord>()
                        .eq(MedicalRecord::getPetId, petId)
                        .orderByDesc(MedicalRecord::getVisitDate));
        for (MedicalRecord record : result.getRecords()) {
            List<MedicalRecordAttachment> attachments = medicalRecordAttachmentMapper.selectByRecordId(record.getId());
            record.setAttachments(attachments);
        }
        return result;
    }

    @Override
    public List<MedicalRecord> getByDoctorId(Integer doctorId) {
        return medicalRecordMapper.selectByDoctorId(doctorId);
    }

    @Override
    public MedicalRecord getByAppointmentId(Integer appointmentId) {
        return medicalRecordMapper.selectByAppointmentId(appointmentId);
    }

    @Override
    @Transactional
    public MedicalRecord updateSoapNotes(Integer recordId, String soapNotes) {
        MedicalRecord record = medicalRecordMapper.selectById(recordId);
        if (record == null) {
            throw new RuntimeException("病历记录不存在");
        }
        record.setSoapNotes(soapNotes);
        record.setUpdatedAt(LocalDateTime.now());
        medicalRecordMapper.updateById(record);
        return record;
    }

    @Override
    @Transactional
    public MedicalRecordAttachment addAttachment(Integer recordId, String fileUrl, String fileType, String description) {
        MedicalRecord record = medicalRecordMapper.selectById(recordId);
        if (record == null) {
            throw new RuntimeException("病历记录不存在");
        }
        MedicalRecordAttachment attachment = new MedicalRecordAttachment();
        attachment.setRecordId(recordId);
        attachment.setFileUrl(fileUrl);
        attachment.setFileType(fileType);
        attachment.setDescription(description);
        attachment.setCreatedAt(LocalDateTime.now());
        medicalRecordAttachmentMapper.insert(attachment);
        return attachment;
    }

    @Override
    public List<MedicalRecordAttachment> getAttachments(Integer recordId) {
        return medicalRecordAttachmentMapper.selectByRecordId(recordId);
    }

    @Override
    @Transactional
    public void deleteAttachment(Integer attachmentId) {
        MedicalRecordAttachment attachment = medicalRecordAttachmentMapper.selectById(attachmentId);
        if (attachment == null) {
            throw new RuntimeException("附件不存在");
        }
        medicalRecordAttachmentMapper.deleteById(attachmentId);
    }

    @Override
    @Transactional
    public MedicalRecord createFromTemplate(Integer templateId, Integer appointmentId, Integer petId, Integer doctorId) {
        MedicalRecordTemplate template = medicalRecordTemplateMapper.selectById(templateId);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }
        if (!"active".equals(template.getStatus())) {
            throw new RuntimeException("模板已禁用");
        }
        MedicalRecord record = new MedicalRecord();
        record.setAppointmentId(appointmentId);
        record.setPetId(petId);
        record.setDoctorId(doctorId);
        record.setVisitDate(LocalDate.now());
        record.setDepartmentId(template.getDepartmentId());
        record.setPetTypeId(template.getPetTypeId());
        record.setSoapNotes(template.getTemplateContent());
        record.setStatus("draft");
        record.setCreatedAt(LocalDateTime.now());
        record.setUpdatedAt(LocalDateTime.now());
        medicalRecordMapper.insert(record);
        return record;
    }

    @Override
    public List<MedicalRecord> getTimelineByPetId(Integer petId) {
        List<MedicalRecord> records = medicalRecordMapper.selectByPetId(petId);
        return records.stream()
                .sorted((r1, r2) -> {
                    if (r1.getVisitDate() == null) return 1;
                    if (r2.getVisitDate() == null) return -1;
                    return r2.getVisitDate().compareTo(r1.getVisitDate());
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public MedicalRecord complete(Integer recordId) {
        MedicalRecord record = medicalRecordMapper.selectById(recordId);
        if (record == null) {
            throw new RuntimeException("病历记录不存在");
        }
        if (!"draft".equals(record.getStatus()) && !"in_progress".equals(record.getStatus())) {
            throw new RuntimeException("当前状态不允许完成操作");
        }
        record.setStatus("completed");
        record.setUpdatedAt(LocalDateTime.now());
        medicalRecordMapper.updateById(record);
        return record;
    }

    @Override
    @Transactional
    public MedicalRecord archive(Integer recordId) {
        MedicalRecord record = medicalRecordMapper.selectById(recordId);
        if (record == null) {
            throw new RuntimeException("病历记录不存在");
        }
        if (!"completed".equals(record.getStatus())) {
            throw new RuntimeException("只有已完成的病历才能归档");
        }
        record.setStatus("archived");
        record.setUpdatedAt(LocalDateTime.now());
        medicalRecordMapper.updateById(record);
        return record;
    }
}
