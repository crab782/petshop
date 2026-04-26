package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.MedicalRecordAttachment;
import com.petshop.mapper.MedicalRecordAttachmentMapper;
import com.petshop.service.MedicalRecordAttachmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MedicalRecordAttachmentServiceImpl implements MedicalRecordAttachmentService {

    @Autowired
    private MedicalRecordAttachmentMapper medicalRecordAttachmentMapper;

    @Override
    @Transactional
    public MedicalRecordAttachment create(MedicalRecordAttachment attachment) {
        attachment.setCreatedAt(LocalDateTime.now());
        medicalRecordAttachmentMapper.insert(attachment);
        return attachment;
    }

    @Override
    public MedicalRecordAttachment getById(Integer id) {
        return medicalRecordAttachmentMapper.selectById(id);
    }

    @Override
    @Transactional
    public MedicalRecordAttachment update(MedicalRecordAttachment attachment) {
        MedicalRecordAttachment existing = medicalRecordAttachmentMapper.selectById(attachment.getId());
        if (existing == null) {
            throw new RuntimeException("附件不存在");
        }
        medicalRecordAttachmentMapper.updateById(attachment);
        return medicalRecordAttachmentMapper.selectById(attachment.getId());
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        MedicalRecordAttachment attachment = medicalRecordAttachmentMapper.selectById(id);
        if (attachment == null) {
            throw new RuntimeException("附件不存在");
        }
        medicalRecordAttachmentMapper.deleteById(id);
    }

    @Override
    public List<MedicalRecordAttachment> getByRecordId(Integer recordId) {
        return medicalRecordAttachmentMapper.selectByRecordId(recordId);
    }

    @Override
    public IPage<MedicalRecordAttachment> getByRecordId(Integer recordId, Page<MedicalRecordAttachment> page) {
        return medicalRecordAttachmentMapper.selectPage(page,
                new LambdaQueryWrapper<MedicalRecordAttachment>()
                        .eq(MedicalRecordAttachment::getRecordId, recordId)
                        .orderByDesc(MedicalRecordAttachment::getCreatedAt));
    }

    @Override
    @Transactional
    public void deleteByRecordId(Integer recordId) {
        List<MedicalRecordAttachment> attachments = medicalRecordAttachmentMapper.selectByRecordId(recordId);
        for (MedicalRecordAttachment attachment : attachments) {
            medicalRecordAttachmentMapper.deleteById(attachment.getId());
        }
    }

    @Override
    public List<MedicalRecordAttachment> getByFileType(String fileType) {
        return medicalRecordAttachmentMapper.selectList(
                new LambdaQueryWrapper<MedicalRecordAttachment>()
                        .eq(MedicalRecordAttachment::getFileType, fileType)
                        .orderByDesc(MedicalRecordAttachment::getCreatedAt));
    }
}
