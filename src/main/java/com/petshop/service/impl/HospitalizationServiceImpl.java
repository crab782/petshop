package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.Hospitalization;
import com.petshop.entity.MedicalRecord;
import com.petshop.entity.Pet;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.HospitalizationMapper;
import com.petshop.mapper.MedicalRecordMapper;
import com.petshop.mapper.PetMapper;
import com.petshop.service.HospitalizationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class HospitalizationServiceImpl extends ServiceImpl<HospitalizationMapper, Hospitalization> implements HospitalizationService {

    @Autowired
    private HospitalizationMapper hospitalizationMapper;

    @Autowired
    private MedicalRecordMapper medicalRecordMapper;

    @Autowired
    private PetMapper petMapper;

    private static final int TOTAL_BEDS = 50;

    @Override
    @Transactional
    public Hospitalization admitPet(Integer petId, Integer medicalRecordId, String bedNumber, BigDecimal dailyFee, String careNotes) {
        if (petId == null) {
            throw new BadRequestException("宠物ID不能为空");
        }

        if (medicalRecordId == null) {
            throw new BadRequestException("病历ID不能为空");
        }

        if (bedNumber == null || bedNumber.isEmpty()) {
            throw new BadRequestException("床位号不能为空");
        }

        if (dailyFee == null || dailyFee.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("每日费用必须大于或等于0");
        }

        Pet pet = petMapper.selectById(petId);
        if (pet == null) {
            throw new ResourceNotFoundException("宠物", "id", petId);
        }

        MedicalRecord medicalRecord = medicalRecordMapper.selectById(medicalRecordId);
        if (medicalRecord == null) {
            throw new ResourceNotFoundException("病历", "id", medicalRecordId);
        }

        if (isBedOccupied(bedNumber)) {
            throw new BadRequestException("床位 " + bedNumber + " 已被占用");
        }

        Hospitalization hospitalization = new Hospitalization();
        hospitalization.setPetId(petId);
        hospitalization.setMedicalRecordId(medicalRecordId);
        hospitalization.setAdmissionDate(LocalDate.now());
        hospitalization.setBedNumber(bedNumber);
        hospitalization.setDailyFee(dailyFee);
        hospitalization.setTotalFee(BigDecimal.ZERO);
        hospitalization.setCareNotes(careNotes);
        hospitalization.setStatus("admitted");

        hospitalizationMapper.insert(hospitalization);
        return hospitalizationMapper.selectById(hospitalization.getId());
    }

    @Override
    @Transactional
    public Hospitalization dischargePet(Integer hospitalizationId, LocalDate dischargeDate) {
        Hospitalization hospitalization = findById(hospitalizationId);

        if (!"admitted".equals(hospitalization.getStatus())) {
            throw new BadRequestException("只有已住院的宠物才能办理出院");
        }

        if (dischargeDate == null) {
            dischargeDate = LocalDate.now();
        }

        if (dischargeDate.isBefore(hospitalization.getAdmissionDate())) {
            throw new BadRequestException("出院日期不能早于入院日期");
        }

        hospitalization.setDischargeDate(dischargeDate);
        hospitalization.setStatus("discharged");

        BigDecimal totalFees = calculateTotalFees(hospitalizationId);
        hospitalization.setTotalFee(totalFees);

        hospitalizationMapper.updateById(hospitalization);
        return hospitalizationMapper.selectById(hospitalizationId);
    }

    @Override
    @Transactional
    public Hospitalization cancelHospitalization(Integer hospitalizationId, String reason) {
        Hospitalization hospitalization = findById(hospitalizationId);

        if (!"admitted".equals(hospitalization.getStatus())) {
            throw new BadRequestException("只有已住院的宠物才能取消住院");
        }

        hospitalization.setStatus("cancelled");
        hospitalization.setCareNotes(reason);
        hospitalization.setDischargeDate(LocalDate.now());

        hospitalizationMapper.updateById(hospitalization);
        return hospitalizationMapper.selectById(hospitalizationId);
    }

    @Override
    public Hospitalization findById(Integer id) {
        if (id == null) {
            throw new BadRequestException("住院ID不能为空");
        }

        Hospitalization hospitalization = hospitalizationMapper.selectById(id);
        if (hospitalization == null) {
            throw new ResourceNotFoundException("住院记录", "id", id);
        }
        return hospitalization;
    }

    @Override
    public List<Hospitalization> findByPetId(Integer petId) {
        if (petId == null) {
            throw new BadRequestException("宠物ID不能为空");
        }
        return hospitalizationMapper.selectByPetId(petId);
    }

    @Override
    public List<Hospitalization> findActiveHospitalizations() {
        return hospitalizationMapper.selectAllAdmitted();
    }

    @Override
    public IPage<Hospitalization> findByPetId(Integer petId, int page, int size) {
        if (petId == null) {
            throw new BadRequestException("宠物ID不能为空");
        }

        Page<Hospitalization> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Hospitalization> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Hospitalization::getPetId, petId);
        wrapper.orderByDesc(Hospitalization::getAdmissionDate);

        return hospitalizationMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public IPage<Hospitalization> findByStatus(String status, int page, int size) {
        if (status == null || status.isEmpty()) {
            throw new BadRequestException("状态不能为空");
        }

        Page<Hospitalization> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Hospitalization> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Hospitalization::getStatus, status);
        wrapper.orderByDesc(Hospitalization::getAdmissionDate);

        return hospitalizationMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public IPage<Hospitalization> findAll(int page, int size) {
        Page<Hospitalization> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Hospitalization> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Hospitalization::getAdmissionDate);

        return hospitalizationMapper.selectPage(pageParam, wrapper);
    }

    @Override
    @Transactional
    public Hospitalization updateHospitalization(Hospitalization hospitalization) {
        if (hospitalization.getId() == null) {
            throw new BadRequestException("住院ID不能为空");
        }

        Hospitalization existingHospitalization = findById(hospitalization.getId());
        if (existingHospitalization == null) {
            throw new ResourceNotFoundException("住院记录", "id", hospitalization.getId());
        }

        hospitalizationMapper.updateById(hospitalization);
        return hospitalizationMapper.selectById(hospitalization.getId());
    }

    @Override
    @Transactional
    public boolean deleteHospitalization(Integer id) {
        Hospitalization hospitalization = findById(id);

        if (!"cancelled".equals(hospitalization.getStatus()) && !"discharged".equals(hospitalization.getStatus())) {
            throw new BadRequestException("只有已取消或已出院的住院记录才能删除");
        }

        return hospitalizationMapper.deleteById(id) > 0;
    }

    @Override
    public BigDecimal calculateTotalFees(Integer hospitalizationId) {
        Hospitalization hospitalization = findById(hospitalizationId);

        LocalDate dischargeDate = hospitalization.getDischargeDate();
        if (dischargeDate == null) {
            dischargeDate = LocalDate.now();
        }

        long days = ChronoUnit.DAYS.between(hospitalization.getAdmissionDate(), dischargeDate);
        if (days <= 0) {
            days = 1;
        }

        return hospitalization.getDailyFee().multiply(BigDecimal.valueOf(days));
    }

    @Override
    public Map<String, Object> checkBedAvailability() {
        List<Hospitalization> activeHospitalizations = findActiveHospitalizations();
        int occupiedBeds = activeHospitalizations.size();
        int availableBeds = TOTAL_BEDS - occupiedBeds;

        Map<String, Object> result = new HashMap<>();
        result.put("totalBeds", TOTAL_BEDS);
        result.put("occupiedBeds", occupiedBeds);
        result.put("availableBeds", availableBeds);
        result.put("occupancyRate", BigDecimal.valueOf(occupiedBeds)
            .multiply(BigDecimal.valueOf(100))
            .divide(BigDecimal.valueOf(TOTAL_BEDS), 2, BigDecimal.ROUND_HALF_UP));
        result.put("activeHospitalizations", activeHospitalizations);

        return result;
    }

    @Override
    public Map<String, Object> getHospitalizationStats() {
        List<Hospitalization> allHospitalizations = hospitalizationMapper.selectList(null);

        long admittedCount = allHospitalizations.stream().filter(h -> "admitted".equals(h.getStatus())).count();
        long dischargedCount = allHospitalizations.stream().filter(h -> "discharged".equals(h.getStatus())).count();
        long cancelledCount = allHospitalizations.stream().filter(h -> "cancelled".equals(h.getStatus())).count();

        BigDecimal totalRevenue = allHospitalizations.stream()
            .filter(h -> "discharged".equals(h.getStatus()))
            .map(Hospitalization::getTotalFee)
            .filter(fee -> fee != null)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> result = new HashMap<>();
        result.put("totalCount", allHospitalizations.size());
        result.put("admittedCount", admittedCount);
        result.put("dischargedCount", dischargedCount);
        result.put("cancelledCount", cancelledCount);
        result.put("totalRevenue", totalRevenue);
        result.put("availableBeds", TOTAL_BEDS - admittedCount);

        return result;
    }

    @Override
    public List<Hospitalization> findByBedNumber(String bedNumber) {
        if (bedNumber == null || bedNumber.isEmpty()) {
            throw new BadRequestException("床位号不能为空");
        }

        LambdaQueryWrapper<Hospitalization> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Hospitalization::getBedNumber, bedNumber);
        wrapper.orderByDesc(Hospitalization::getAdmissionDate);

        return hospitalizationMapper.selectList(wrapper);
    }

    @Override
    public boolean isBedOccupied(String bedNumber) {
        if (bedNumber == null || bedNumber.isEmpty()) {
            return false;
        }

        LambdaQueryWrapper<Hospitalization> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Hospitalization::getBedNumber, bedNumber);
        wrapper.eq(Hospitalization::getStatus, "admitted");

        return hospitalizationMapper.selectCount(wrapper) > 0;
    }

    @Override
    public Map<String, Object> getHospitalizationDetail(Integer hospitalizationId) {
        Hospitalization hospitalization = findById(hospitalizationId);

        Pet pet = petMapper.selectById(hospitalization.getPetId());
        MedicalRecord medicalRecord = medicalRecordMapper.selectById(hospitalization.getMedicalRecordId());

        BigDecimal currentFees = calculateTotalFees(hospitalizationId);

        Map<String, Object> result = new HashMap<>();
        result.put("hospitalization", hospitalization);
        result.put("pet", pet);
        result.put("medicalRecord", medicalRecord);
        result.put("currentFees", currentFees);
        result.put("hospitalizationDays", calculateHospitalizationDays(hospitalization));

        return result;
    }

    @Override
    @Transactional
    public void updateCareNotes(Integer hospitalizationId, String careNotes) {
        Hospitalization hospitalization = findById(hospitalizationId);
        hospitalization.setCareNotes(careNotes);
        hospitalizationMapper.updateById(hospitalization);
    }

    @Override
    public IPage<Hospitalization> searchHospitalizations(String keyword, String status, LocalDate startDate, LocalDate endDate, int page, int size) {
        Page<Hospitalization> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Hospitalization> wrapper = new LambdaQueryWrapper<>();

        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(Hospitalization::getBedNumber, keyword);
        }

        if (status != null && !status.isEmpty()) {
            wrapper.eq(Hospitalization::getStatus, status);
        }

        if (startDate != null) {
            wrapper.ge(Hospitalization::getAdmissionDate, startDate);
        }

        if (endDate != null) {
            wrapper.le(Hospitalization::getAdmissionDate, endDate);
        }

        wrapper.orderByDesc(Hospitalization::getAdmissionDate);

        return hospitalizationMapper.selectPage(pageParam, wrapper);
    }

    private long calculateHospitalizationDays(Hospitalization hospitalization) {
        LocalDate endDate = hospitalization.getDischargeDate() != null ?
            hospitalization.getDischargeDate() : LocalDate.now();

        long days = ChronoUnit.DAYS.between(hospitalization.getAdmissionDate(), endDate);
        return days <= 0 ? 1 : days;
    }
}
