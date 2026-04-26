package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.HealthPackage;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.HealthPackageMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class HealthPackageService {

    @Autowired
    private HealthPackageMapper healthPackageMapper;

    public HealthPackage create(HealthPackage healthPackage) {
        healthPackage.setStatus("active");
        healthPackage.setCreatedAt(LocalDateTime.now());
        healthPackage.setUpdatedAt(LocalDateTime.now());
        healthPackageMapper.insert(healthPackage);
        return healthPackage;
    }

    public HealthPackage findById(Integer id) {
        HealthPackage healthPackage = healthPackageMapper.selectById(id);
        if (healthPackage == null) {
            throw new ResourceNotFoundException("健康套餐", "id", id);
        }
        return healthPackage;
    }

    public List<HealthPackage> findAll() {
        return healthPackageMapper.selectList(
            new LambdaQueryWrapper<HealthPackage>()
                .orderByAsc(HealthPackage::getPrice)
        );
    }

    public List<HealthPackage> findActivePackages() {
        return healthPackageMapper.selectAllActive();
    }

    public List<HealthPackage> findByPetTypeId(Integer petTypeId) {
        return healthPackageMapper.selectByPetTypeId(petTypeId);
    }

    public Map<String, Object> findWithPage(String keyword, String status, Integer petTypeId, int page, int size) {
        LambdaQueryWrapper<HealthPackage> wrapper = new LambdaQueryWrapper<HealthPackage>()
            .orderByAsc(HealthPackage::getPrice);

        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w
                .like(HealthPackage::getName, keyword.trim())
                .or()
                .like(HealthPackage::getDescription, keyword.trim())
            );
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(HealthPackage::getStatus, status);
        }
        if (petTypeId != null) {
            wrapper.eq(HealthPackage::getPetTypeId, petTypeId);
        }

        Page<HealthPackage> packagePage = healthPackageMapper.selectPage(
            new Page<>(page, size), wrapper
        );

        Map<String, Object> result = new HashMap<>();
        result.put("data", packagePage.getRecords());
        result.put("total", packagePage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) packagePage.getTotal() / size));
        return result;
    }

    public HealthPackage update(Integer id, HealthPackage healthPackage) {
        HealthPackage existing = findById(id);
        healthPackage.setId(id);
        healthPackage.setCreatedAt(existing.getCreatedAt());
        healthPackage.setUpdatedAt(LocalDateTime.now());
        healthPackageMapper.updateById(healthPackage);
        return healthPackage;
    }

    public void delete(Integer id) {
        findById(id);
        healthPackageMapper.deleteById(id);
    }

    public List<String> getServicesIncluded(Integer packageId) {
        HealthPackage healthPackage = findById(packageId);
        String servicesIncluded = healthPackage.getServicesIncluded();
        if (servicesIncluded == null || servicesIncluded.isEmpty()) {
            return List.of();
        }
        return Arrays.asList(servicesIncluded.split(","));
    }

    public Map<String, Object> purchaseAndActivate(Integer userId, Integer packageId, Integer petId) {
        HealthPackage healthPackage = findById(packageId);

        if (!"active".equals(healthPackage.getStatus())) {
            throw new BadRequestException("该健康套餐已下架");
        }

        LocalDate startDate = LocalDate.now();
        LocalDate endDate = startDate.plusDays(healthPackage.getDurationDays());

        Map<String, Object> result = new HashMap<>();
        result.put("packageId", packageId);
        result.put("packageName", healthPackage.getName());
        result.put("price", healthPackage.getPrice());
        result.put("startDate", startDate);
        result.put("endDate", endDate);
        result.put("servicesIncluded", getServicesIncluded(packageId));
        result.put("status", "active");
        result.put("message", "健康套餐购买成功");

        return result;
    }
}
