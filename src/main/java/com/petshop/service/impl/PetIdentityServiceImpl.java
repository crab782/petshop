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

/**
 * 宠物身份服务实现类
 * 实现宠物身份档案的创建、更新、查询、电子档案生成等业务逻辑
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Service
public class PetIdentityServiceImpl extends ServiceImpl<PetIdentityMapper, PetIdentity> implements PetIdentityService {

    @Autowired
    private PetChipService petChipService;

    private static final ObjectMapper objectMapper = new ObjectMapper();
    private static final DateTimeFormatter dateTimeFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    {
        // 配置 ObjectMapper 以支持 Java 8 日期时间 API
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        objectMapper.setDateFormat(new java.text.SimpleDateFormat("yyyy-MM-dd HH:mm:ss"));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PetIdentity createIdentity(PetIdentity petIdentity) {
        // 验证必填字段
        if (!StringUtils.hasText(petIdentity.getName())) {
            throw new IllegalArgumentException("宠物名称不能为空");
        }
        if (!StringUtils.hasText(petIdentity.getType())) {
            throw new IllegalArgumentException("宠物类型不能为空");
        }
        if (petIdentity.getUserId() == null) {
            throw new IllegalArgumentException("用户 ID 不能为空");
        }

        // 验证宠物类型
        if (!isValidPetType(petIdentity.getType())) {
            throw new IllegalArgumentException("无效的宠物类型，支持：猫、狗、其他");
        }

        // 验证性别
        if (StringUtils.hasText(petIdentity.getGender()) && !isValidGender(petIdentity.getGender())) {
            throw new IllegalArgumentException("无效的性别，支持：male、female");
        }

        // 如果有关联芯片，验证芯片是否存在
        if (petIdentity.getChipId() != null) {
            PetChip chip = petChipService.getById(petIdentity.getChipId());
            if (chip == null) {
                throw new IllegalArgumentException("关联的芯片不存在");
            }
        }

        // 设置默认值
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

        // 保存宠物身份档案
        baseMapper.insert(petIdentity);
        return petIdentity;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PetIdentity updateIdentity(PetIdentity petIdentity) {
        if (petIdentity.getId() == null) {
            throw new IllegalArgumentException("身份档案 ID 不能为空");
        }

        // 检查宠物身份是否存在
        PetIdentity existing = baseMapper.selectById(petIdentity.getId());
        if (existing == null) {
            throw new RuntimeException("宠物身份档案不存在");
        }

        // 验证宠物类型（如果提供了）
        if (StringUtils.hasText(petIdentity.getType()) && !isValidPetType(petIdentity.getType())) {
            throw new IllegalArgumentException("无效的宠物类型，支持：猫、狗、其他");
        }

        // 验证性别（如果提供了）
        if (StringUtils.hasText(petIdentity.getGender()) && !isValidGender(petIdentity.getGender())) {
            throw new IllegalArgumentException("无效的性别，支持：male、female");
        }

        // 如果有关联芯片，验证芯片是否存在
        if (petIdentity.getChipId() != null) {
            PetChip chip = petChipService.getById(petIdentity.getChipId());
            if (chip == null) {
                throw new IllegalArgumentException("关联的芯片不存在");
            }
        }

        // 更新字段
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
    public PetIdentity getIdentityById(Integer id) {
        if (id == null) {
            return null;
        }
        return baseMapper.selectById(id);
    }

    @Override
    public List<PetIdentity> getIdentitiesByUserId(Integer userId) {
        if (userId == null) {
            return List.of();
        }
        LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetIdentity::getUserId, userId)
                .orderByDesc(PetIdentity::getCreatedAt);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public Page<PetIdentity> searchIdentities(Integer userId, String type, String breed,
                                               String name, Boolean isLost, int page, int size) {
        Page<PetIdentity> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();

        // 构建多条件查询
        if (userId != null) {
            wrapper.eq(PetIdentity::getUserId, userId);
        }
        if (StringUtils.hasText(type)) {
            wrapper.eq(PetIdentity::getType, type);
        }
        if (StringUtils.hasText(breed)) {
            wrapper.eq(PetIdentity::getBreed, breed);
        }
        if (StringUtils.hasText(name)) {
            wrapper.like(PetIdentity::getName, name);
        }
        if (isLost != null) {
            wrapper.eq(PetIdentity::getIsLost, isLost);
        }

        wrapper.orderByDesc(PetIdentity::getCreatedAt);
        return baseMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public Map<String, Object> generateArchive(Integer petId) {
        if (petId == null) {
            throw new IllegalArgumentException("身份档案 ID 不能为空");
        }

        PetIdentity petIdentity = getIdentityById(petId);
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
    public boolean registerLost(Integer petId, LocalDateTime lostTime, String lostLocation, String description) {
        if (petId == null) {
            throw new IllegalArgumentException("身份档案 ID 不能为空");
        }

        PetIdentity petIdentity = getIdentityById(petId);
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

        PetIdentity petIdentity = getIdentityById(petId);
        if (petIdentity == null) {
            throw new RuntimeException("宠物身份档案不存在");
        }

        if (!Boolean.TRUE.equals(petIdentity.getIsLost())) {
            throw new RuntimeException("该宠物未登记为走失状态");
        }

        petIdentity.setIsLost(false);
        String foundInfo = "\n【找回登记】\n时间：" + LocalDateTime.now().format(dateTimeFormatter);
        petIdentity.setDescription(petIdentity.getDescription() != null ? 
                petIdentity.getDescription() + foundInfo : foundInfo);
        petIdentity.setUpdatedAt(LocalDateTime.now());

        baseMapper.updateById(petIdentity);
        return true;
    }

    @Override
    public PetIdentity create(PetIdentity petIdentity) {
        return createIdentity(petIdentity);
    }

    @Override
    public PetIdentity findById(Integer id) {
        return getIdentityById(id);
    }

    @Override
    public List<PetIdentity> findByUserId(Integer userId) {
        return getIdentitiesByUserId(userId);
    }

    @Override
    public Map<String, Object> search(Integer userId, String name, String type, String healthStatus, Boolean isLost, int pageNum, int pageSize) {
        Page<PetIdentity> pageResult = searchIdentities(userId, type, null, name, isLost, pageNum, pageSize);
        
        Map<String, Object> result = new HashMap<>();
        result.put("list", pageResult.getRecords());
        result.put("total", pageResult.getTotal());
        result.put("pageNum", pageNum);
        result.put("pageSize", pageSize);
        
        return result;
    }

    @Override
    public PetIdentity update(PetIdentity petIdentity) {
        return updateIdentity(petIdentity);
    }

    @Override
    public void delete(Integer id) {
        if (id != null) {
            baseMapper.deleteById(id);
        }
    }

    @Override
    public List<PetIdentity> findLostPets() {
        LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetIdentity::getIsLost, true)
                .orderByDesc(PetIdentity::getUpdatedAt);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public PetIdentity getIdentityByChipId(Integer chipId) {
        if (chipId == null) {
            return null;
        }
        LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetIdentity::getChipId, chipId);
        return baseMapper.selectOne(wrapper);
    }

    @Override
    public long countByUserId(Integer userId) {
        if (userId == null) {
            return 0;
        }
        LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetIdentity::getUserId, userId);
        return baseMapper.selectCount(wrapper);
    }

    /**
     * 验证宠物类型是否有效
     *
     * @param type 宠物类型
     * @return true-有效，false-无效
     */
    private boolean isValidPetType(String type) {
        return "猫".equals(type) || "狗".equals(type) || "其他".equals(type);
    }

    /**
     * 验证性别是否有效
     *
     * @param gender 性别
     * @return true-有效，false-无效
     */
    private boolean isValidGender(String gender) {
        return "male".equals(gender) || "female".equals(gender);
    }
}
