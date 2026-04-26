package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Examination;

import java.util.List;
import java.util.Map;

public interface ExaminationService {

    Examination create(Examination examination);

    Examination findById(Integer id);

    List<Examination> findByMedicalRecordId(Integer medicalRecordId);

    List<Examination> findByType(String examinationType);

    Page<Examination> findAll(int page, int size);

    Page<Examination> searchByStatus(String status, int page, int size);

    Page<Examination> searchByType(String examinationType, int page, int size);

    Examination update(Examination examination);

    void delete(Integer id);

    Examination createWithResult(Examination examination, String result, String doctorNotes);

    Examination completeExamination(Integer examinationId, String result);

    Examination reviewExamination(Integer examinationId);

    Examination setPendingStatus(Integer examinationId);

    Map<String, Object> getExaminationDetail(Integer examinationId);

    Map<String, Object> getExaminationsByMedicalRecord(Integer medicalRecordId, int page, int size);

    String generateReport(Integer examinationId);

    int batchUpdateStatus(List<Integer> ids, String status);

    List<Examination> findByMedicalRecordIdAndType(Integer medicalRecordId, String examinationType);
}
