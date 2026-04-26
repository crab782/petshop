package com.petshop.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.MedicalRecordAttachment;

import java.util.List;

public interface MedicalRecordAttachmentService {

    MedicalRecordAttachment create(MedicalRecordAttachment attachment);

    MedicalRecordAttachment getById(Integer id);

    MedicalRecordAttachment update(MedicalRecordAttachment attachment);

    void delete(Integer id);

    List<MedicalRecordAttachment> getByRecordId(Integer recordId);

    IPage<MedicalRecordAttachment> getByRecordId(Integer recordId, Page<MedicalRecordAttachment> page);

    void deleteByRecordId(Integer recordId);

    List<MedicalRecordAttachment> getByFileType(String fileType);
}
