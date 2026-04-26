package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.PetImmunity;
import com.petshop.mapper.PetImmunityMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

/**
 * 宠物免疫服务类
 * 提供宠物免疫记录的管理、查询、到期提醒等功能
 */
@Service
public class PetImmunityService {

    @Autowired
    private PetImmunityMapper petImmunityMapper;

    /**
     * 添加免疫记录
     *
     * @param petImmunity 免疫记录信息
     * @return 添加后的免疫记录
     */
    public PetImmunity addImmunityRecord(PetImmunity petImmunity) {
        // 计算下次接种日期
        if (petImmunity.getImmunityDate() != null && petImmunity.getValidityPeriod() != null) {
            LocalDateTime nextDate = petImmunity.getImmunityDate().plusMonths(petImmunity.getValidityPeriod());
            petImmunity.setNextImmunityDate(nextDate);
        }

        // 默认设置为有效
        if (petImmunity.getIsValid() == null) {
            petImmunity.setIsValid(true);
        }

        petImmunity.setCreatedAt(LocalDateTime.now());
        petImmunityMapper.insert(petImmunity);
        return petImmunity;
    }

    /**
     * 根据宠物 ID 查询免疫记录列表
     *
     * @param petId 宠物 ID
     * @return 免疫记录列表
     */
    public List<PetImmunity> getImmunityByPetId(Integer petId) {
        LambdaQueryWrapper<PetImmunity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetImmunity::getPetId, petId)
                .orderByDesc(PetImmunity::getImmunityDate);
        return petImmunityMapper.selectList(wrapper);
    }

    /**
     * 查询到期免疫记录
     * 查询未来 30 天内需要接种的疫苗
     *
     * @param petId 宠物 ID
     * @return 到期免疫记录列表
     */
    public List<PetImmunity> getNextImmunityDue(Integer petId) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime future = now.plusDays(30);

        LambdaQueryWrapper<PetImmunity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetImmunity::getPetId, petId)
                .eq(PetImmunity::getIsValid, true)
                .ge(PetImmunity::getNextImmunityDate, now)
                .le(PetImmunity::getNextImmunityDate, future)
                .orderByAsc(PetImmunity::getNextImmunityDate);

        return petImmunityMapper.selectList(wrapper);
    }

    /**
     * 查询所有过期免疫记录
     *
     * @param petId 宠物 ID
     * @return 过期免疫记录列表
     */
    public List<PetImmunity> getExpiredImmunity(Integer petId) {
        LocalDateTime now = LocalDateTime.now();

        LambdaQueryWrapper<PetImmunity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetImmunity::getPetId, petId)
                .eq(PetImmunity::getIsValid, true)
                .lt(PetImmunity::getNextImmunityDate, now)
                .orderByAsc(PetImmunity::getNextImmunityDate);

        return petImmunityMapper.selectList(wrapper);
    }

    /**
     * 根据 ID 查询免疫记录
     *
     * @param id 免疫记录 ID
     * @return 免疫记录信息
     */
    public PetImmunity findById(Integer id) {
        return petImmunityMapper.selectById(id);
    }

    /**
     * 更新免疫记录
     *
     * @param petImmunity 免疫记录信息
     * @return 更新后的免疫记录
     */
    public PetImmunity updateImmunityRecord(PetImmunity petImmunity) {
        // 如果更新了接种日期和有效期，重新计算下次接种日期
        if (petImmunity.getImmunityDate() != null && petImmunity.getValidityPeriod() != null) {
            LocalDateTime nextDate = petImmunity.getImmunityDate().plusMonths(petImmunity.getValidityPeriod());
            petImmunity.setNextImmunityDate(nextDate);
        }

        petImmunityMapper.updateById(petImmunity);
        return petImmunity;
    }

    /**
     * 标记免疫记录为无效
     *
     * @param id 免疫记录 ID
     * @return 是否更新成功
     */
    public boolean markInvalid(Integer id) {
        PetImmunity petImmunity = findById(id);
        if (petImmunity == null) {
            return false;
        }

        petImmunity.setIsValid(false);
        petImmunityMapper.updateById(petImmunity);
        return true;
    }

    /**
     * 删除免疫记录
     *
     * @param id 免疫记录 ID
     */
    public void delete(Integer id) {
        petImmunityMapper.deleteById(id);
    }

    /**
     * 获取宠物免疫统计信息
     *
     * @param petId 宠物 ID
     * @return 统计信息
     */
    public Map<String, Object> getImmunityStats(Integer petId) {
        List<PetImmunity> allImmunity = getImmunityByPetId(petId);
        List<PetImmunity> dueSoon = getNextImmunityDue(petId);
        List<PetImmunity> expired = getExpiredImmunity(petId);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalRecords", allImmunity.size());
        stats.put("validRecords", allImmunity.stream().filter(PetImmunity::getIsValid).count());
        stats.put("dueSoonCount", dueSoon.size());
        stats.put("expiredCount", expired.size());

        return stats;
    }
}
