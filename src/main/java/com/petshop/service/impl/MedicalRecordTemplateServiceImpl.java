package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.MedicalRecordTemplate;
import com.petshop.mapper.MedicalRecordTemplateMapper;
import com.petshop.service.MedicalRecordTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MedicalRecordTemplateServiceImpl implements MedicalRecordTemplateService {

    @Autowired
    private MedicalRecordTemplateMapper medicalRecordTemplateMapper;

    @Override
    @Transactional
    public MedicalRecordTemplate create(MedicalRecordTemplate template) {
        template.setCreatedAt(LocalDateTime.now());
        template.setUpdatedAt(LocalDateTime.now());
        if (template.getStatus() == null) {
            template.setStatus("active");
        }
        medicalRecordTemplateMapper.insert(template);
        return template;
    }

    @Override
    public MedicalRecordTemplate getById(Integer id) {
        return medicalRecordTemplateMapper.selectById(id);
    }

    @Override
    @Transactional
    public MedicalRecordTemplate update(MedicalRecordTemplate template) {
        MedicalRecordTemplate existing = medicalRecordTemplateMapper.selectById(template.getId());
        if (existing == null) {
            throw new RuntimeException("模板不存在");
        }
        template.setUpdatedAt(LocalDateTime.now());
        medicalRecordTemplateMapper.updateById(template);
        return medicalRecordTemplateMapper.selectById(template.getId());
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        MedicalRecordTemplate template = medicalRecordTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }
        medicalRecordTemplateMapper.deleteById(id);
    }

    @Override
    public List<MedicalRecordTemplate> getAllActive() {
        return medicalRecordTemplateMapper.selectAllActive();
    }

    @Override
    public List<MedicalRecordTemplate> getByPetTypeId(Integer petTypeId) {
        return medicalRecordTemplateMapper.selectByPetTypeId(petTypeId);
    }

    @Override
    public List<MedicalRecordTemplate> getByDepartmentId(Integer departmentId) {
        return medicalRecordTemplateMapper.selectByDepartmentId(departmentId);
    }

    @Override
    public IPage<MedicalRecordTemplate> getAll(Page<MedicalRecordTemplate> page) {
        return medicalRecordTemplateMapper.selectPage(page,
                new LambdaQueryWrapper<MedicalRecordTemplate>()
                        .orderByAsc(MedicalRecordTemplate::getName));
    }

    @Override
    @Transactional
    public MedicalRecordTemplate toggleStatus(Integer id) {
        MedicalRecordTemplate template = medicalRecordTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }
        String newStatus = "active".equals(template.getStatus()) ? "inactive" : "active";
        template.setStatus(newStatus);
        template.setUpdatedAt(LocalDateTime.now());
        medicalRecordTemplateMapper.updateById(template);
        return template;
    }

    @Override
    @Transactional
    public void batchDelete(List<Integer> ids) {
        for (Integer id : ids) {
            MedicalRecordTemplate template = medicalRecordTemplateMapper.selectById(id);
            if (template == null) {
                throw new RuntimeException("模板 ID " + id + " 不存在");
            }
        }
        for (Integer id : ids) {
            medicalRecordTemplateMapper.deleteById(id);
        }
    }

    @Override
    @Transactional
    public int batchEnable(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            MedicalRecordTemplate template = medicalRecordTemplateMapper.selectById(id);
            if (template != null) {
                template.setStatus("active");
                template.setUpdatedAt(LocalDateTime.now());
                medicalRecordTemplateMapper.updateById(template);
                count++;
            }
        }
        return count;
    }

    @Override
    @Transactional
    public int batchDisable(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            MedicalRecordTemplate template = medicalRecordTemplateMapper.selectById(id);
            if (template != null) {
                template.setStatus("inactive");
                template.setUpdatedAt(LocalDateTime.now());
                medicalRecordTemplateMapper.updateById(template);
                count++;
            }
        }
        return count;
    }
}
