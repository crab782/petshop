package com.petshop.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.Hospitalization;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface HospitalizationService extends IService<Hospitalization> {

    Hospitalization admitPet(Integer petId, Integer medicalRecordId, String bedNumber, BigDecimal dailyFee, String careNotes);

    Hospitalization dischargePet(Integer hospitalizationId, LocalDate dischargeDate);

    Hospitalization cancelHospitalization(Integer hospitalizationId, String reason);

    Hospitalization findById(Integer id);

    List<Hospitalization> findByPetId(Integer petId);

    List<Hospitalization> findActiveHospitalizations();

    IPage<Hospitalization> findByPetId(Integer petId, int page, int size);

    IPage<Hospitalization> findByStatus(String status, int page, int size);

    IPage<Hospitalization> findAll(int page, int size);

    Hospitalization updateHospitalization(Hospitalization hospitalization);

    boolean deleteHospitalization(Integer id);

    BigDecimal calculateTotalFees(Integer hospitalizationId);

    Map<String, Object> checkBedAvailability();

    Map<String, Object> getHospitalizationStats();

    List<Hospitalization> findByBedNumber(String bedNumber);

    boolean isBedOccupied(String bedNumber);

    Map<String, Object> getHospitalizationDetail(Integer hospitalizationId);

    void updateCareNotes(Integer hospitalizationId, String careNotes);

    IPage<Hospitalization> searchHospitalizations(String keyword, String status, LocalDate startDate, LocalDate endDate, int page, int size);
}
