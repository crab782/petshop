package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.PetChip;
import com.petshop.entity.PetIdentity;
import com.petshop.mapper.PetIdentityMapper;
import com.petshop.service.PetChipService;
import com.petshop.service.PetIdentityService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class PetIdentityServiceImpl extends ServiceImpl<PetIdentityMapper, PetIdentity> implements PetIdentityService {

    @Autowired
    private PetChipService petChipService;

    private static final ObjectMapper objectMapper = new ObjectMapper();
    private static final DateTimeFormatter dateTimeFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    {
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        objectMapper.setDateFormat(new java.text.SimpleDateFormat("yyyy-MM-dd HH:mm:ss"));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PetIdentity create(PetIdentity petIdentity) {
        if (!StringUtils.hasText(petIdentity.getName())) {
            throw new IllegalArgumentException("宠物名称不能为空");
        }
        if (!StringUtils.hasText(petIdentity.getType())) {
            throw new IllegalArgumentException("宠物类型不能为空");
        }
        if (petIdentity.getUserId() == null) {
            throw new IllegalArgumentException("用户 ID 不能为空");
        }

        if (!isValidPetType(petIdentity.getType())) {
            throw new IllegalArgumentException("无效的宠物类型，支持：猫、狗、其他");
        }

        if (StringUtils.hasText(petIdentity.getGender()) && !isValidGender(petIdentity.getGender())) {
            throw new IllegalArgumentException("无效的性别，支持：male、female");
        }

        if (petIdentity.getChipId() != null) {
            PetChip chip = petChipService.getById(petIdentity.getChipId());
            if (chip == null) {
                throw new IllegalArgumentException("关联的芯片不存在");
            }
        }

        if (petIdentity.getAge() == null) {
            petIdentity.setAge(0);
        }
        if (petIdentity.getIsLost() == null) {
            petIdentity.setIsLost(false);
        }
        if (petIdentity.getSterilizationStatus() == null) {
            petIdentity.setSterilizationStatus(false);
        }
        if (petIdentity.getHealthStatus() == null) {
            petIdentity.setHealthStatus("healthy");
        }
        petIdentity.setCreatedAt(LocalDateTime.now());
        petIdentity.setUpdatedAt(LocalDateTime.now());

        baseMapper.insert(petIdentity);
        return petIdentity;
    }

    @Override
    public PetIdentity findById(Integer id) {
        if (id == null) {
            return null;
        }
        return baseMapper.selectById(id);
    }

    @Override
    public List<PetIdentity> findByUserId(Integer userId) {
        if (userId == null) {
            return List.of();
        }
        LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetIdentity::getUserId, userId)
                .orderByDesc(PetIdentity::getCreatedAt);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public Map<String, Object> search(Integer userId, String name, String type,
                                       String healthStatus, Boolean isLost,
                                       int pageNum, int pageSize) {
        Page<PetIdentity> pageParam = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();

        if (userId != null) {
            wrapper.eq(PetIdentity::getUserId, userId);
        }
        if (StringUtils.hasText(name)) {
            wrapper.like(PetIdentity::getName, name);
        }
        if (StringUtils.hasText(type)) {
            wrapper.eq(PetIdentity::getType, type);
        }
        if (StringUtils.hasText(healthStatus)) {
            wrapper.eq(PetIdentity::getHealthStatus, healthStatus);
        }
        if (isLost != null) {
            wrapper.eq(PetIdentity::getIsLost, isLost);
        }

        wrapper.orderByDesc(PetIdentity::getCreatedAt);
        Page<PetIdentity> result = baseMapper.selectPage(pageParam, wrapper);

        Map<String, Object> response = new HashMap<>();
        response.put("list", result.getRecords());
        response.put("total", result.getTotal());
        response.put("pageNum", result.getCurrent());
        response.put("pageSize", result.getSize());
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PetIdentity update(PetIdentity petIdentity) {
        if (petIdentity.getId() == null) {
            throw new IllegalArgumentException("身份档案 ID 不能为空");
        }

        PetIdentity existing = baseMapper.selectById(petIdentity.getId());
        if (existing == null) {
            throw new RuntimeException("宠物身份档案不存在");
        }

        if (StringUtils.hasText(petIdentity.getType()) && !isValidPetType(petIdentity.getType())) {
            throw new IllegalArgumentException("无效的宠物类型，支持：猫、狗、其他");
        }

        if (StringUtils.hasText(petIdentity.getGender()) && !isValidGender(petIdentity.getGender())) {
            throw new IllegalArgumentException("无效的性别，支持：male、female");
        }

        if (petIdentity.getChipId() != null) {
            PetChip chip = petChipService.getById(petIdentity.getChipId());
            if (chip == null) {
                throw new IllegalArgumentException("关联的芯片不存在");
            }
        }

        if (StringUtils.hasText(petIdentity.getName())) {
            existing.setName(petIdentity.getName());
        }
        if (StringUtils.hasText(petIdentity.getType())) {
            existing.setType(petIdentity.getType());
        }
        if (StringUtils.hasText(petIdentity.getBreed())) {
            existing.setBreed(petIdentity.getBreed());
        }
        if (petIdentity.getAge() != null) {
            existing.setAge(petIdentity.getAge());
        }
        if (StringUtils.hasText(petIdentity.getGender())) {
            existing.setGender(petIdentity.getGender());
        }
        if (StringUtils.hasText(petIdentity.getColor())) {
            existing.setColor(petIdentity.getColor());
        }
        if (petIdentity.getWeight() != null) {
            existing.setWeight(petIdentity.getWeight());
        }
        if (StringUtils.hasText(petIdentity.getHealthStatus())) {
            existing.setHealthStatus(petIdentity.getHealthStatus());
        }
        if (petIdentity.getSterilizationStatus() != null) {
            existing.setSterilizationStatus(petIdentity.getSterilizationStatus());
        }
        if (StringUtils.hasText(petIdentity.getDescription())) {
            existing.setDescription(petIdentity.getDescription());
        }
        if (StringUtils.hasText(petIdentity.getAvatar())) {
            existing.setAvatar(petIdentity.getAvatar());
        }
        if (petIdentity.getChipId() != null) {
            existing.setChipId(petIdentity.getChipId());
        }
        
        existing.setUpdatedAt(LocalDateTime.now());

        baseMapper.updateById(existing);
        return existing;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        if (id == null) {
            throw new IllegalArgumentException("身份档案 ID 不能为空");
        }
        baseMapper.deleteById(id);
    }

    @Override
    public Map<String, Object> generateArchive(Integer petId) {
        if (petId == null) {
            throw new IllegalArgumentException("身份档案 ID 不能为空");
        }

        PetIdentity petIdentity = findById(petId);
        if (petIdentity == null) {
            throw new RuntimeException("宠物身份档案不存在");
        }

        Map<String, Object> archive = new LinkedHashMap<>();
        archive.put("archiveId", petIdentity.getId());
        archive.put("generatedTime", LocalDateTime.now().format(dateTimeFormatter));
        
        Map<String, Object> basicInfo = new LinkedHashMap<>();
        basicInfo.put("name", petIdentity.getName());
        basicInfo.put("type", petIdentity.getType());
        basicInfo.put("breed", petIdentity.getBreed());
        basicInfo.put("age", petIdentity.getAge() + "个月");
        basicInfo.put("gender", "male".equals(petIdentity.getGender()) ? "公" : "母");
        basicInfo.put("color", petIdentity.getColor());
        basicInfo.put("weight", petIdentity.getWeight() != null ? petIdentity.getWeight() + "kg" : "未知");
        archive.put("basicInfo", basicInfo);
        
        Map<String, Object> healthInfo = new LinkedHashMap<>();
        String healthStatusText = switch (petIdentity.getHealthStatus()) {
            case "healthy" -> "健康";
            case "sick" -> "患病";
            case "recovering" -> "康复中";
            default -> "未知";
        };
        healthInfo.put("status", healthStatusText);
        healthInfo.put("sterilization", Boolean.TRUE.equals(petIdentity.getSterilizationStatus()) ? "已绝育" : "未绝育");
        archive.put("healthInfo", healthInfo);
        
        if (petIdentity.getChipId() != null) {
            PetChip chip = petChipService.getById(petIdentity.getChipId());
            if (chip != null) {
                Map<String, Object> chipInfo = new LinkedHashMap<>();
                chipInfo.put("chipCode", chip.getChipCode());
                chipInfo.put("implantDate", chip.getImplantDate() != null ? 
                        chip.getImplantDate().format(dateTimeFormatter) : "未知");
                chipInfo.put("implantLocation", chip.getImplantLocation());
                chipInfo.put("chipBrand", chip.getChipBrand());
                chipInfo.put("isActive", Boolean.TRUE.equals(chip.getIsActive()) ? "已激活" : "未激活");
                archive.put("chipInfo", chipInfo);
            }
        }
        
        Map<String, Object> lostInfo = new LinkedHashMap<>();
        lostInfo.put("isLost", Boolean.TRUE.equals(petIdentity.getIsLost()) ? "是" : "否");
        if (Boolean.TRUE.equals(petIdentity.getIsLost())) {
            lostInfo.put("lostTime", petIdentity.getUpdatedAt() != null ? 
                    petIdentity.getUpdatedAt().format(dateTimeFormatter) : "未知");
        }
        archive.put("lostInfo", lostInfo);
        
        Map<String, Object> archiveInfo = new LinkedHashMap<>();
        archiveInfo.put("createdAt", petIdentity.getCreatedAt().format(dateTimeFormatter));
        archiveInfo.put("updatedAt", petIdentity.getUpdatedAt().format(dateTimeFormatter));
        archiveInfo.put("ownerId", petIdentity.getUserId());
        if (petIdentity.getMerchantId() != null) {
            archiveInfo.put("serviceMerchantId", petIdentity.getMerchantId());
        }
        archive.put("archiveInfo", archiveInfo);

        return archive;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean registerLost(Integer petId, LocalDateTime lostTime,
                                 String lostLocation, String description) {
        if (petId == null) {
            throw new IllegalArgumentException("身份档案 ID 不能为空");
        }

        PetIdentity petIdentity = findById(petId);
        if (petIdentity == null) {
            throw new RuntimeException("宠物身份档案不存在");
        }

        if (Boolean.TRUE.equals(petIdentity.getIsLost())) {
            throw new RuntimeException("该宠物已登记为走失状态");
        }

        petIdentity.setIsLost(true);
        String lostInfo = "\n【走失登记】\n地点：" + lostLocation + 
                         "\n时间：" + lostTime.format(dateTimeFormatter) +
                         "\n说明：" + description;
        petIdentity.setDescription(petIdentity.getDescription() != null ? 
                petIdentity.getDescription() + lostInfo : lostInfo);
        petIdentity.setUpdatedAt(LocalDateTime.now());

        baseMapper.updateById(petIdentity);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markFound(Integer petId) {
        if (petId == null) {
            throw new IllegalArgumentException("身份档案 ID 不能为空");
        }

        PetIdentity petIdentity = findById(petId);
        if (petIdentity == null) {
            throw new RuntimeException("宠物身份档案不存在");
        }

        petIdentity.setIsLost(false);
        petIdentity.setUpdatedAt(LocalDateTime.now());

        baseMapper.updateById(petIdentity);
        return true;
    }

    private boolean isValidPetType(String type) {
        return "猫".equals(type) || "狗".equals(type) || "其他".equals(type);
    }

    private boolean isValidGender(String gender) {
        return "male".equals(gender) || "female".equals(gender);
    }
}
