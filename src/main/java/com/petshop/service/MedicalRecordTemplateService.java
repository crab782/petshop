package com.petshop.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.MedicalRecordTemplate;

import java.util.List;

public interface MedicalRecordTemplateService {

    MedicalRecordTemplate create(MedicalRecordTemplate template);

    MedicalRecordTemplate getById(Integer id);

    MedicalRecordTemplate update(MedicalRecordTemplate template);

    void delete(Integer id);

    List<MedicalRecordTemplate> getAllActive();

    List<MedicalRecordTemplate> getByPetTypeId(Integer petTypeId);

    List<MedicalRecordTemplate> getByDepartmentId(Integer departmentId);

    IPage<MedicalRecordTemplate> getAll(Page<MedicalRecordTemplate> page);

    MedicalRecordTemplate toggleStatus(Integer id);

    void batchDelete(List<Integer> ids);

    int batchEnable(List<Integer> ids);

    int batchDisable(List<Integer> ids);
}
