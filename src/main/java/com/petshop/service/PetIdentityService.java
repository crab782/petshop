package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.PetIdentity;
import com.petshop.mapper.PetIdentityMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 宠物身份服务类
 * 提供宠物身份档案的创建、查询、更新、删除等功能
 */
@Service
public class PetIdentityService {

    @Autowired
    private PetIdentityMapper petIdentityMapper;

    /**
     * 创建宠物身份档案
     *
     * @param petIdentity 宠物身份信息
     * @return 创建后的宠物身份档案
     */
    public PetIdentity create(PetIdentity petIdentity) {
        petIdentity.setCreatedAt(LocalDateTime.now());
        petIdentity.setUpdatedAt(LocalDateTime.now());
        petIdentityMapper.insert(petIdentity);
        return petIdentity;
    }

    /**
     * 根据 ID 查询宠物身份档案
     *
     * @param id 宠物身份档案 ID
     * @return 宠物身份档案，不存在则返回 null
     */
    public PetIdentity findById(Integer id) {
        return petIdentityMapper.selectById(id);
    }

    /**
     * 根据用户 ID 查询宠物身份档案列表
     *
     * @param userId 用户 ID
     * @return 宠物身份档案列表
     */
    public List<PetIdentity> findByUserId(Integer userId) {
        LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetIdentity::getUserId, userId);
        return petIdentityMapper.selectList(wrapper);
    }

    /**
     * 多条件搜索宠物身份档案
     *
     * @param userId      用户 ID（可选）
     * @param name        宠物名称（可选，模糊匹配）
     * @param type        宠物类型（可选）
     * @param healthStatus 健康状况（可选）
     * @param isLost      是否走失（可选）
     * @param pageNum     页码
     * @param pageSize    每页大小
     * @return 包含数据列表和总数的 Map
     */
    public Map<String, Object> search(Integer userId, String name, String type,
                                      String healthStatus, Boolean isLost,
                                      int pageNum, int pageSize) {
        Page<PetIdentity> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();

        if (userId != null) {
            wrapper.eq(PetIdentity::getUserId, userId);
        }
        if (name != null && !name.isEmpty()) {
            wrapper.like(PetIdentity::getName, name);
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq(PetIdentity::getType, type);
        }
        if (healthStatus != null && !healthStatus.isEmpty()) {
            wrapper.eq(PetIdentity::getHealthStatus, healthStatus);
        }
        if (isLost != null) {
            wrapper.eq(PetIdentity::getIsLost, isLost);
        }

        wrapper.orderByDesc(PetIdentity::getCreatedAt);

        Page<PetIdentity> resultPage = petIdentityMapper.selectPage(page, wrapper);

        Map<String, Object> response = new HashMap<>();
        response.put("data", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("page", pageNum);
        response.put("pageSize", pageSize);

        return response;
    }

    /**
     * 更新宠物身份档案
     *
     * @param petIdentity 宠物身份信息
     * @return 更新后的宠物身份档案
     */
    public PetIdentity update(PetIdentity petIdentity) {
        petIdentity.setUpdatedAt(LocalDateTime.now());
        petIdentityMapper.updateById(petIdentity);
        return petIdentity;
    }

    /**
     * 删除宠物身份档案
     *
     * @param id 宠物身份档案 ID
     */
    public void delete(Integer id) {
        petIdentityMapper.deleteById(id);
    }

    /**
     * 生成宠物电子档案
     * 整合宠物基本信息、芯片信息、免疫信息等
     *
     * @param petId 宠物身份档案 ID
     * @return 电子档案数据
     */
    public Map<String, Object> generateArchive(Integer petId) {
        PetIdentity petIdentity = findById(petId);
        if (petIdentity == null) {
            return null;
        }

        Map<String, Object> archive = new HashMap<>();
        archive.put("basicInfo", petIdentity);
        archive.put("generatedAt", LocalDateTime.now());
        archive.put("archiveId", "ARCHIVE-" + petId + "-" + System.currentTimeMillis());

        return archive;
    }

    /**
     * 登记宠物走失
     *
     * @param petId 宠物身份档案 ID
     * @param lostTime 走失时间
     * @param lostLocation 走失地点
     * @param description 走失描述
     * @return 是否登记成功
     */
    public boolean registerLost(Integer petId, LocalDateTime lostTime,
                                String lostLocation, String description) {
        PetIdentity petIdentity = findById(petId);
        if (petIdentity == null) {
            return false;
        }

        petIdentity.setIsLost(true);
        petIdentity.setDescription(description);
        petIdentity.setUpdatedAt(LocalDateTime.now());
        petIdentityMapper.updateById(petIdentity);

        return true;
    }

    /**
     * 标记宠物为已找到
     *
     * @param petId 宠物身份档案 ID
     * @return 是否更新成功
     */
    public boolean markFound(Integer petId) {
        PetIdentity petIdentity = findById(petId);
        if (petIdentity == null) {
            return false;
        }

        petIdentity.setIsLost(false);
        petIdentity.setUpdatedAt(LocalDateTime.now());
        petIdentityMapper.updateById(petIdentity);

        return true;
    }
}
