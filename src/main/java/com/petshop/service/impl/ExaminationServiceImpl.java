package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Examination;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.ExaminationMapper;
import com.petshop.service.ExaminationService;
import jakarta.annotation.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ExaminationServiceImpl implements ExaminationService {

    @Resource
    private ExaminationMapper examinationMapper;

    @Override
    public Examination create(Examination examination) {
        if (examination.getExaminationDate() == null) {
            examination.setExaminationDate(LocalDate.now());
        }
        if (examination.getStatus() == null) {
            examination.setStatus("pending");
        }
        examinationMapper.insert(examination);
        return examination;
    }

    @Override
    public Examination findById(Integer id) {
        Examination examination = examinationMapper.selectById(id);
        if (examination == null) {
            throw new ResourceNotFoundException("检查", "id", id);
        }
        return examination;
    }

    @Override
    public List<Examination> findByMedicalRecordId(Integer medicalRecordId) {
        return examinationMapper.selectByMedicalRecordId(medicalRecordId);
    }

    @Override
    public List<Examination> findByType(String examinationType) {
        LambdaQueryWrapper<Examination> wrapper = new LambdaQueryWrapper<Examination>()
                .eq(Examination::getExaminationType, examinationType)
                .orderByDesc(Examination::getExaminationDate);
        return examinationMapper.selectList(wrapper);
    }

    @Override
    public Page<Examination> findAll(int page, int size) {
        Page<Examination> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Examination> wrapper = new LambdaQueryWrapper<Examination>()
                .orderByDesc(Examination::getCreatedAt);
        return examinationMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public Page<Examination> searchByStatus(String status, int page, int size) {
        Page<Examination> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Examination> wrapper = new LambdaQueryWrapper<Examination>()
                .eq(Examination::getStatus, status)
                .orderByDesc(Examination::getCreatedAt);
        return examinationMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public Page<Examination> searchByType(String examinationType, int page, int size) {
        Page<Examination> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Examination> wrapper = new LambdaQueryWrapper<Examination>()
                .eq(Examination::getExaminationType, examinationType)
                .orderByDesc(Examination::getCreatedAt);
        return examinationMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public Examination update(Examination examination) {
        Examination existing = findById(examination.getId());
        examinationMapper.updateById(examination);
        return examination;
    }

    @Override
    public void delete(Integer id) {
        Examination examination = findById(id);
        examinationMapper.deleteById(id);
    }

    @Override
    @Transactional
    public Examination createWithResult(Examination examination, String result, String doctorNotes) {
        if (examination.getExaminationDate() == null) {
            examination.setExaminationDate(LocalDate.now());
        }
        examination.setResult(result);
        examination.setDoctorNotes(doctorNotes);
        examination.setStatus("completed");
        examinationMapper.insert(examination);
        return examination;
    }

    @Override
    @Transactional
    public Examination completeExamination(Integer examinationId, String result) {
        Examination examination = findById(examinationId);
        if (!"pending".equals(examination.getStatus())) {
            throw new BadRequestException("只有待完成的检查才能标记为完成");
        }
        examination.setResult(result);
        examination.setStatus("completed");
        examinationMapper.updateById(examination);
        return examination;
    }

    @Override
    @Transactional
    public Examination reviewExamination(Integer examinationId) {
        Examination examination = findById(examinationId);
        if (!"completed".equals(examination.getStatus())) {
            throw new BadRequestException("只有已完成的检查才能审核");
        }
        examination.setStatus("reviewed");
        examinationMapper.updateById(examination);
        return examination;
    }

    @Override
    @Transactional
    public Examination setPendingStatus(Integer examinationId) {
        Examination examination = findById(examinationId);
        examination.setStatus("pending");
        examinationMapper.updateById(examination);
        return examination;
    }

    @Override
    public Map<String, Object> getExaminationDetail(Integer examinationId) {
        Examination examination = findById(examinationId);

        Map<String, Object> result = new HashMap<>();
        result.put("examination", examination);
        result.put("status", examination.getStatus());
        return result;
    }

    @Override
    public Map<String, Object> getExaminationsByMedicalRecord(Integer medicalRecordId, int page, int size) {
        Page<Examination> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Examination> wrapper = new LambdaQueryWrapper<Examination>()
                .eq(Examination::getMedicalRecordId, medicalRecordId)
                .orderByDesc(Examination::getExaminationDate);
        Page<Examination> resultPage = examinationMapper.selectPage(pageParam, wrapper);

        Map<String, Object> result = new HashMap<>();
        result.put("data", resultPage.getRecords());
        result.put("total", resultPage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) resultPage.getTotal() / size));
        return result;
    }

    @Override
    @Transactional
    public String generateReport(Integer examinationId) {
        Examination examination = findById(examinationId);
        if (!"completed".equals(examination.getStatus()) && !"reviewed".equals(examination.getStatus())) {
            throw new BadRequestException("只有已完成或已审核的检查才能生成报告");
        }

        String reportUrl = "/reports/examination/" + examinationId + ".pdf";
        examination.setReportUrl(reportUrl);
        examinationMapper.updateById(examination);

        return reportUrl;
    }

    @Override
    @Transactional
    public int batchUpdateStatus(List<Integer> ids, String status) {
        int count = 0;
        for (Integer id : ids) {
            Examination examination = examinationMapper.selectById(id);
            if (examination != null) {
                examination.setStatus(status);
                examinationMapper.updateById(examination);
                count++;
            }
        }
        return count;
    }

    @Override
    public List<Examination> findByMedicalRecordIdAndType(Integer medicalRecordId, String examinationType) {
        LambdaQueryWrapper<Examination> wrapper = new LambdaQueryWrapper<Examination>()
                .eq(Examination::getMedicalRecordId, medicalRecordId)
                .eq(Examination::getExaminationType, examinationType)
                .orderByDesc(Examination::getExaminationDate);
        return examinationMapper.selectList(wrapper);
    }
}
