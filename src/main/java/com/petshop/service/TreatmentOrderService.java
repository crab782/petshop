package com.petshop.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.TreatmentOrder;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface TreatmentOrderService extends IService<TreatmentOrder> {

    TreatmentOrder createTreatmentOrder(TreatmentOrder treatmentOrder);

    TreatmentOrder createFromMedicalRecord(Integer medicalRecordId, Integer serviceId, BigDecimal estimatedAmount, String notes);

    TreatmentOrder updateTreatmentOrder(TreatmentOrder treatmentOrder);

    TreatmentOrder findById(Integer id);

    List<TreatmentOrder> findByMedicalRecordId(Integer medicalRecordId);

    List<TreatmentOrder> findByPetId(Integer petId);

    IPage<TreatmentOrder> findByMedicalRecordId(Integer medicalRecordId, int page, int size);

    IPage<TreatmentOrder> findByPetId(Integer petId, int page, int size);

    IPage<TreatmentOrder> findAll(int page, int size);

    TreatmentOrder updateStatus(Integer id, String status);

    boolean deleteTreatmentOrder(Integer id);

    BigDecimal calculateEstimatedAmount(Integer serviceId);

    void updateActualAmount(Integer id, BigDecimal actualAmount);

    Map<String, Object> getCostEstimation(Integer medicalRecordId);

    List<TreatmentOrder> findByStatus(String status);

    IPage<TreatmentOrder> findByStatus(String status, int page, int size);

    Map<String, Object> getOrderStats(Integer medicalRecordId);
}
