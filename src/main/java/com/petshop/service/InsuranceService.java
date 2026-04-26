package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Insurance;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.InsuranceMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class InsuranceService {

    @Autowired
    private InsuranceMapper insuranceMapper;

    public Insurance create(Insurance insurance) {
        insurance.setStatus("active");
        insurance.setCreatedAt(LocalDateTime.now());
        insurance.setUpdatedAt(LocalDateTime.now());
        insuranceMapper.insert(insurance);
        return insurance;
    }

    public Insurance findById(Integer id) {
        Insurance insurance = insuranceMapper.selectById(id);
        if (insurance == null) {
            throw new ResourceNotFoundException("保险", "id", id);
        }
        return insurance;
    }

    public List<Insurance> findAll() {
        return insuranceMapper.selectList(
            new LambdaQueryWrapper<Insurance>()
                .orderByDesc(Insurance::getCreatedAt)
        );
    }

    public Insurance findActiveByUserAndPet(Integer userId, Integer petId) {
        return insuranceMapper.selectActiveByUserAndPet(userId, petId);
    }

    public List<Insurance> findByUserId(Integer userId) {
        return insuranceMapper.selectList(
            new LambdaQueryWrapper<Insurance>()
                .eq(Insurance::getUserId, userId)
                .orderByDesc(Insurance::getCreatedAt)
        );
    }

    public List<Insurance> findByPetId(Integer petId) {
        return insuranceMapper.selectList(
            new LambdaQueryWrapper<Insurance>()
                .eq(Insurance::getPetId, petId)
                .orderByDesc(Insurance::getCreatedAt)
        );
    }

    public Map<String, Object> findByUserIdWithPage(Integer userId, String status, int page, int size) {
        LambdaQueryWrapper<Insurance> wrapper = new LambdaQueryWrapper<Insurance>()
            .eq(Insurance::getUserId, userId)
            .orderByDesc(Insurance::getCreatedAt);

        if (status != null && !status.isEmpty()) {
            wrapper.eq(Insurance::getStatus, status);
        }

        Page<Insurance> insurancePage = insuranceMapper.selectPage(
            new Page<>(page, size), wrapper
        );

        Map<String, Object> result = new HashMap<>();
        result.put("data", insurancePage.getRecords());
        result.put("total", insurancePage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) insurancePage.getTotal() / size));
        return result;
    }

    public Insurance purchaseInsurance(Integer userId, Integer petId, String insuranceCompany,
                                        LocalDate startDate, LocalDate endDate,
                                        java.math.BigDecimal coverageAmount) {
        Insurance existing = insuranceMapper.selectActiveByUserAndPet(userId, petId);
        if (existing != null && "active".equals(existing.getStatus())) {
            throw new BadRequestException("该宠物已有生效中的保险");
        }

        String policyNumber = "INS" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        Insurance insurance = new Insurance();
        insurance.setUserId(userId);
        insurance.setPetId(petId);
        insurance.setInsuranceCompany(insuranceCompany);
        insurance.setPolicyNumber(policyNumber);
        insurance.setStartDate(startDate);
        insurance.setEndDate(endDate);
        insurance.setCoverageAmount(coverageAmount);
        insurance.setClaimCount(0);
        insurance.setStatus("active");
        insurance.setCreatedAt(LocalDateTime.now());
        insurance.setUpdatedAt(LocalDateTime.now());
        insuranceMapper.insert(insurance);
        return insurance;
    }

    public boolean hasCoverage(Integer userId, Integer petId) {
        Insurance insurance = insuranceMapper.selectActiveByUserAndPet(userId, petId);
        return insurance != null && "active".equals(insurance.getStatus());
    }

    public Map<String, Object> getCoverageInfo(Integer userId, Integer petId) {
        Insurance insurance = insuranceMapper.selectActiveByUserAndPet(userId, petId);
        if (insurance == null || !"active".equals(insurance.getStatus())) {
            Map<String, Object> result = new HashMap<>();
            result.put("hasCoverage", false);
            result.put("message", "当前没有生效中的保险");
            return result;
        }

        Map<String, Object> result = new HashMap<>();
        result.put("hasCoverage", true);
        result.put("policyNumber", insurance.getPolicyNumber());
        result.put("insuranceCompany", insurance.getInsuranceCompany());
        result.put("coverageAmount", insurance.getCoverageAmount());
        result.put("startDate", insurance.getStartDate());
        result.put("endDate", insurance.getEndDate());
        result.put("claimCount", insurance.getClaimCount());
        result.put("remainingClaims", insurance.getClaimCount() >= 0 ? "无限制" : "有限制");
        result.put("status", insurance.getStatus());
        return result;
    }

    @Transactional
    public Insurance submitClaim(Integer insuranceId) {
        Insurance insurance = findById(insuranceId);
        if (!"active".equals(insurance.getStatus())) {
            throw new BadRequestException("该保险未生效，无法理赔");
        }
        if (insurance.getEndDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("该保险已过期，无法理赔");
        }
        insurance.setClaimCount(insurance.getClaimCount() + 1);
        insurance.setUpdatedAt(LocalDateTime.now());
        insuranceMapper.updateById(insurance);
        return insurance;
    }

    public Insurance update(Integer id, Insurance insurance) {
        Insurance existing = findById(id);
        insurance.setId(id);
        insurance.setCreatedAt(existing.getCreatedAt());
        insurance.setUpdatedAt(LocalDateTime.now());
        insuranceMapper.updateById(insurance);
        return insurance;
    }

    public void delete(Integer id) {
        findById(id);
        insuranceMapper.deleteById(id);
    }

    @Scheduled(cron = "0 0 1 * * ?")
    @Transactional
    public void expireOldInsurance() {
        LocalDate today = LocalDate.now();
        LambdaQueryWrapper<Insurance> wrapper = new LambdaQueryWrapper<Insurance>()
            .eq(Insurance::getStatus, "active")
            .lt(Insurance::getEndDate, today);

        List<Insurance> expiredInsurances = insuranceMapper.selectList(wrapper);
        for (Insurance insurance : expiredInsurances) {
            insurance.setStatus("expired");
            insurance.setUpdatedAt(LocalDateTime.now());
            insuranceMapper.updateById(insurance);
        }
    }
}
