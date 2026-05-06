package com.petshop.service.impl;

import com.petshop.entity.MedicalRecordAttachment;
import com.petshop.service.impl.MedicalRecordAttachmentServiceImpl;


import com.petshop.service.MedicalRecordAttachmentService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;

@Service
public class MedicalRecordAttachmentServiceImpl implements MedicalRecordAttachmentService {

    @Override
    public MedicalRecordAttachment create(MedicalRecordAttachment attachment) {
        return null;
    }

    @Override
    public MedicalRecordAttachment getById(Integer id) {
        return null;
    }

    @Override
    public MedicalRecordAttachment update(MedicalRecordAttachment attachment) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO: implement
    }

    @Override
    public List<MedicalRecordAttachment> getByRecordId(Integer recordId) {
        return List.of();
    }

    @Override
    public IPage<MedicalRecordAttachment> getByRecordId(Integer recordId, Page<MedicalRecordAttachment> page) {
        return new Page<>();
    }

    @Override
    public void deleteByRecordId(Integer recordId) {
        // TODO: implement
    }

    @Override
    public List<MedicalRecordAttachment> getByFileType(String fileType) {
        return List.of();
    }
}
