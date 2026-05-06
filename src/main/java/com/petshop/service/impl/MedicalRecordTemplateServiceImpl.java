package com.petshop.service.impl;

import com.petshop.entity.MedicalRecordTemplate;
import com.petshop.service.impl.MedicalRecordTemplateServiceImpl;


import com.petshop.service.MedicalRecordTemplateService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;

@Service
public class MedicalRecordTemplateServiceImpl implements MedicalRecordTemplateService {

    @Override
    public MedicalRecordTemplate create(MedicalRecordTemplate template) {
        return null;
    }

    @Override
    public MedicalRecordTemplate getById(Integer id) {
        return null;
    }

    @Override
    public MedicalRecordTemplate update(MedicalRecordTemplate template) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO: implement
    }

    @Override
    public List<MedicalRecordTemplate> getAllActive() {
        return List.of();
    }

    @Override
    public List<MedicalRecordTemplate> getByPetTypeId(Integer petTypeId) {
        return List.of();
    }

    @Override
    public List<MedicalRecordTemplate> getByDepartmentId(Integer departmentId) {
        return List.of();
    }

    @Override
    public IPage<MedicalRecordTemplate> getAll(Page<MedicalRecordTemplate> page) {
        return new Page<>();
    }

    @Override
    public MedicalRecordTemplate toggleStatus(Integer id) {
        return null;
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO: implement
    }

    @Override
    public int batchEnable(List<Integer> ids) {
        return 0;
    }

    @Override
    public int batchDisable(List<Integer> ids) {
        return 0;
    }
}
