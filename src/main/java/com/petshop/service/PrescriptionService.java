package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Prescription;
import com.petshop.entity.PrescriptionItem;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface PrescriptionService {

    Prescription create(Prescription prescription);

    Prescription findById(Integer id);

    List<Prescription> findByMedicalRecordId(Integer medicalRecordId);

    List<Prescription> findByDoctorId(Integer doctorId);

    Page<Prescription> findAll(int page, int size);

    Page<Prescription> searchByStatus(String status, int page, int size);

    Prescription update(Prescription prescription);

    void delete(Integer id);

    Prescription createWithItems(Prescription prescription, List<PrescriptionItem> items);

    Prescription approvePrescription(Integer prescriptionId);

    Prescription rejectPrescription(Integer prescriptionId);

    Prescription completePrescription(Integer prescriptionId);

    List<PrescriptionItem> getPrescriptionItems(Integer prescriptionId);

    BigDecimal calculateTotalAmount(Integer prescriptionId);

    Map<String, Object> getPrescriptionDetail(Integer prescriptionId);

    Map<String, Object> getPrescriptionsByMedicalRecord(Integer medicalRecordId, int page, int size);

    int batchUpdateStatus(List<Integer> ids, String status);
}
