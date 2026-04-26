package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.PetChip;
import com.petshop.mapper.PetChipMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * 宠物芯片服务类
 * 提供宠物芯片的验证、查询等功能
 * 符合 GB/T 23771-2009 标准（15 位数字编码）
 */
@Service
public class PetChipService {

    @Autowired
    private PetChipMapper petChipMapper;

    /**
     * 芯片编码验证正则表达式（GB/T 23771-2009 标准：15 位数字）
     */
    private static final Pattern CHIP_CODE_PATTERN = Pattern.compile("^\\d{15}$");

    /**
     * 验证芯片编码是否符合 GB/T 23771-2009 标准
     *
     * @param chipCode 芯片编码
     * @return 验证结果，包含是否有效和错误信息
     */
    public Map<String, Object> validateChipCode(String chipCode) {
        Map<String, Object> result = new HashMap<>();

        if (chipCode == null || chipCode.isEmpty()) {
            result.put("valid", false);
            result.put("message", "芯片编码不能为空");
            return result;
        }

        if (!CHIP_CODE_PATTERN.matcher(chipCode).matches()) {
            result.put("valid", false);
            result.put("message", "芯片编码必须符合 GB/T 23771-2009 标准（15 位数字）");
            return result;
        }

        result.put("valid", true);
        result.put("message", "芯片编码格式正确");
        return result;
    }

    /**
     * 根据芯片编码查询芯片信息
     *
     * @param chipCode 芯片编码
     * @return 芯片信息，不存在则返回 null
     */
    public PetChip getChipByCode(String chipCode) {
        LambdaQueryWrapper<PetChip> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetChip::getChipCode, chipCode);
        return petChipMapper.selectOne(wrapper);
    }

    /**
     * 根据宠物 ID 查询芯片信息
     *
     * @param petId 宠物 ID
     * @return 芯片信息，不存在则返回 null
     */
    public PetChip getChipByPetId(Integer petId) {
        LambdaQueryWrapper<PetChip> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetChip::getPetId, petId);
        return petChipMapper.selectOne(wrapper);
    }

    /**
     * 创建芯片记录
     *
     * @param petChip 芯片信息
     * @return 创建后的芯片记录
     */
    public PetChip create(PetChip petChip) {
        // 验证芯片编码
        Map<String, Object> validation = validateChipCode(petChip.getChipCode());
        if (!(Boolean) validation.get("valid")) {
            throw new IllegalArgumentException((String) validation.get("message"));
        }

        // 检查芯片编码是否已存在
        PetChip existingChip = getChipByCode(petChip.getChipCode());
        if (existingChip != null) {
            throw new IllegalArgumentException("该芯片编码已被使用");
        }

        petChip.setCreatedAt(LocalDateTime.now());
        petChip.setUpdatedAt(LocalDateTime.now());
        petChipMapper.insert(petChip);
        return petChip;
    }

    /**
     * 根据 ID 查询芯片信息
     *
     * @param id 芯片 ID
     * @return 芯片信息
     */
    public PetChip findById(Integer id) {
        return petChipMapper.selectById(id);
    }

    /**
     * 更新芯片信息
     *
     * @param petChip 芯片信息
     * @return 更新后的芯片信息
     */
    public PetChip update(PetChip petChip) {
        petChip.setUpdatedAt(LocalDateTime.now());
        petChipMapper.updateById(petChip);
        return petChip;
    }

    /**
     * 激活芯片
     *
     * @param chipId 芯片 ID
     * @return 是否激活成功
     */
    public boolean activate(Integer chipId) {
        PetChip petChip = findById(chipId);
        if (petChip == null) {
            return false;
        }

        petChip.setIsActive(true);
        petChip.setUpdatedAt(LocalDateTime.now());
        petChipMapper.updateById(petChip);
        return true;
    }

    /**
     * 删除芯片记录
     *
     * @param id 芯片 ID
     */
    public void delete(Integer id) {
        petChipMapper.deleteById(id);
    }
}
