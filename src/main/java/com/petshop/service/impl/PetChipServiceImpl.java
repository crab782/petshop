package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.PetChip;
import com.petshop.mapper.PetChipMapper;
import com.petshop.service.PetChipService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * 宠物芯片服务实现类
 * 实现宠物芯片的验证、查询等业务逻辑
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Service
public class PetChipServiceImpl extends ServiceImpl<PetChipMapper, PetChip> implements PetChipService {

    /**
     * GB/T 23771-2009 标准芯片编码正则表达式：15 位数字
     */
    private static final String CHIP_CODE_PATTERN = "^\\d{15}$";

    @Override
    public Map<String, Object> validateChipCode(String chipCode) {
        Map<String, Object> result = new HashMap<>();
        boolean isValid = true;
        if (!StringUtils.hasText(chipCode)) {
            isValid = false;
        } else if (!chipCode.matches(CHIP_CODE_PATTERN)) {
            isValid = false;
        }
        result.put("isValid", isValid);
        result.put("chipCode", chipCode);
        return result;
    }

    @Override
    public PetChip create(PetChip petChip) {
        return createChip(petChip);
    }

    @Override
    public PetChip findById(Integer id) {
        return getById(id);
    }

    @Override
    public PetChip update(PetChip petChip) {
        updateById(petChip);
        return petChip;
    }

    @Override
    public boolean activate(Integer chipId) {
        PetChip petChip = getById(chipId);
        if (petChip == null) {
            return false;
        }
        petChip.setIsActive(true);
        updateById(petChip);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        removeById(id);
    }

    @Override
    public PetChip getChipByCode(String chipCode) {
        if (!StringUtils.hasText(chipCode)) {
            return null;
        }
        LambdaQueryWrapper<PetChip> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetChip::getChipCode, chipCode);
        return baseMapper.selectOne(wrapper);
    }

    @Override
    public PetChip getChipByPetId(Integer petId) {
        if (petId == null) {
            return null;
        }
        LambdaQueryWrapper<PetChip> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetChip::getPetId, petId);
        return baseMapper.selectOne(wrapper);
    }

    @Transactional(rollbackFor = Exception.class)
    public PetChip createChip(PetChip petChip) {
        if (petChip.getChipCode() == null || !petChip.getChipCode().matches(CHIP_CODE_PATTERN)) {
            throw new IllegalArgumentException("芯片编码不符合 GB/T 23771-2009 标准，必须是 15 位数字");
        }
        
        // 检查芯片编码是否已存在
        PetChip existing = getChipByCode(petChip.getChipCode());
        if (existing != null) {
            throw new RuntimeException("芯片编码已存在，不能重复创建");
        }
        
        // 设置默认值
        if (petChip.getIsActive() == null) {
            petChip.setIsActive(false);
        }
        if (petChip.getCreatedAt() == null) {
            petChip.setCreatedAt(LocalDateTime.now());
        }
        
        // 保存芯片信息
        baseMapper.insert(petChip);
        return petChip;
    }

    @Transactional(rollbackFor = Exception.class)
    public PetChip activateChip(String chipCode) {
        PetChip petChip = getChipByCode(chipCode);
        if (petChip == null) {
            throw new RuntimeException("芯片不存在");
        }
        
        if (Boolean.TRUE.equals(petChip.getIsActive())) {
            throw new RuntimeException("芯片已激活，无需重复激活");
        }
        
        petChip.setIsActive(true);
        baseMapper.updateById(petChip);
        return petChip;
    }

    @Transactional(rollbackFor = Exception.class)
    public PetChip bindChipToPet(String chipCode, Integer petId) {
        if (petId == null) {
            throw new IllegalArgumentException("宠物 ID 不能为空");
        }
        
        PetChip petChip = getChipByCode(chipCode);
        if (petChip == null) {
            throw new RuntimeException("芯片不存在");
        }
        
        // 检查芯片是否已绑定其他宠物
        if (petChip.getPetId() != null && !petChip.getPetId().equals(petId)) {
            throw new RuntimeException("芯片已绑定其他宠物，不能重复绑定");
        }
        
        petChip.setPetId(petId);
        baseMapper.updateById(petChip);
        return petChip;
    }

    public Page<PetChip> pageList(int page, int size, Boolean isActive) {
        Page<PetChip> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<PetChip> wrapper = new LambdaQueryWrapper<>();
        
        if (isActive != null) {
            wrapper.eq(PetChip::getIsActive, isActive);
        }
        
        wrapper.orderByDesc(PetChip::getCreatedAt);
        return baseMapper.selectPage(pageParam, wrapper);
    }
}
