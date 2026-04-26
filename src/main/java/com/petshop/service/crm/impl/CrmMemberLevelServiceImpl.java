package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmMemberLevel;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.crm.CrmMemberLevelMapper;
import com.petshop.service.crm.CrmMemberLevelService;
import jakarta.annotation.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class CrmMemberLevelServiceImpl implements CrmMemberLevelService {

    @Resource
    private CrmMemberLevelMapper crmMemberLevelMapper;

    @Override
    public Page<CrmMemberLevel> getLevels(int page, int size, String keyword, String status) {
        Page<CrmMemberLevel> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<CrmMemberLevel> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(CrmMemberLevel::getLevelName, keyword)
                    .or().like(CrmMemberLevel::getLevelCode, keyword)
                    .or().like(CrmMemberLevel::getDescription, keyword));
        }
        
        if (StringUtils.hasText(status)) {
            wrapper.eq(CrmMemberLevel::getStatus, status);
        }
        
        wrapper.orderByDesc(CrmMemberLevel::getSortOrder);
        
        return crmMemberLevelMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public CrmMemberLevel getLevelById(Integer id) {
        CrmMemberLevel level = crmMemberLevelMapper.selectById(id);
        if (level == null) {
            throw new ResourceNotFoundException("会员等级不存在");
        }
        return level;
    }

    @Override
    public CrmMemberLevel createLevel(CrmMemberLevel level) {
        if (level.getLevelCode() == null || level.getLevelCode().trim().isEmpty()) {
            throw new BadRequestException("等级编码不能为空");
        }
        
        CrmMemberLevel exists = crmMemberLevelMapper.selectByLevelCode(level.getLevelCode());
        if (exists != null) {
            throw new BadRequestException("等级编码已存在");
        }
        
        if (level.getLevelName() == null || level.getLevelName().trim().isEmpty()) {
            throw new BadRequestException("等级名称不能为空");
        }
        
        if (level.getMinPoints() == null || level.getMinPoints() < 0) {
            throw new BadRequestException("最低积分必须大于等于 0");
        }
        
        if (level.getMaxPoints() != null && level.getMaxPoints() < level.getMinPoints()) {
            throw new BadRequestException("最高积分不能小于最低积分");
        }
        
        if (level.getDiscountRate() != null && 
            (level.getDiscountRate().compareTo(new java.math.BigDecimal("0")) < 0 || 
             level.getDiscountRate().compareTo(new java.math.BigDecimal("10")) > 0)) {
            throw new BadRequestException("折扣率必须在 0-10 之间");
        }
        
        level.setStatus("active");
        level.setCreatedAt(LocalDateTime.now());
        level.setUpdatedAt(LocalDateTime.now());
        
        crmMemberLevelMapper.insert(level);
        return level;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmMemberLevel updateLevel(Integer id, CrmMemberLevel level) {
        CrmMemberLevel exists = getLevelById(id);
        
        if (level.getLevelCode() != null && !level.getLevelCode().equals(exists.getLevelCode())) {
            CrmMemberLevel codeExists = crmMemberLevelMapper.selectByLevelCode(level.getLevelCode());
            if (codeExists != null && !codeExists.getId().equals(id)) {
                throw new BadRequestException("等级编码已存在");
            }
            exists.setLevelCode(level.getLevelCode());
        }
        
        if (level.getLevelName() != null) {
            exists.setLevelName(level.getLevelName());
        }
        
        if (level.getMinPoints() != null) {
            if (level.getMinPoints() < 0) {
                throw new BadRequestException("最低积分必须大于等于 0");
            }
            exists.setMinPoints(level.getMinPoints());
        }
        
        if (level.getMaxPoints() != null) {
            if (level.getMaxPoints() < exists.getMinPoints()) {
                throw new BadRequestException("最高积分不能小于最低积分");
            }
            exists.setMaxPoints(level.getMaxPoints());
        }
        
        if (level.getDiscountRate() != null) {
            if (level.getDiscountRate().compareTo(new java.math.BigDecimal("0")) < 0 || 
                level.getDiscountRate().compareTo(new java.math.BigDecimal("10")) > 0) {
                throw new BadRequestException("折扣率必须在 0-10 之间");
            }
            exists.setDiscountRate(level.getDiscountRate());
        }
        
        if (level.getDescription() != null) {
            exists.setDescription(level.getDescription());
        }
        
        if (level.getIcon() != null) {
            exists.setIcon(level.getIcon());
        }
        
        if (level.getSortOrder() != null) {
            exists.setSortOrder(level.getSortOrder());
        }
        
        if (level.getStatus() != null) {
            exists.setStatus(level.getStatus());
        }
        
        exists.setUpdatedAt(LocalDateTime.now());
        
        crmMemberLevelMapper.updateById(exists);
        return exists;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteLevel(Integer id) {
        getLevelById(id);
        crmMemberLevelMapper.deleteById(id);
    }

    @Override
    public List<CrmMemberLevel> getAllActiveLevels() {
        return crmMemberLevelMapper.selectAllActive();
    }

    @Override
    public CrmMemberLevel getLevelByCode(String levelCode) {
        return crmMemberLevelMapper.selectByLevelCode(levelCode);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDeleteLevels(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new BadRequestException("删除的 ID 列表不能为空");
        }
        for (Integer id : ids) {
            deleteLevel(id);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmMemberLevel enableLevel(Integer id) {
        CrmMemberLevel level = getLevelById(id);
        level.setStatus("active");
        level.setUpdatedAt(LocalDateTime.now());
        crmMemberLevelMapper.updateById(level);
        return level;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmMemberLevel disableLevel(Integer id) {
        CrmMemberLevel level = getLevelById(id);
        level.setStatus("disabled");
        level.setUpdatedAt(LocalDateTime.now());
        crmMemberLevelMapper.updateById(level);
        return level;
    }

    @Override
    public Map<String, Object> getLevelStatistics() {
        Map<String, Object> result = new HashMap<>();
        
        List<CrmMemberLevel> allLevels = crmMemberLevelMapper.selectList(null);
        
        long activeCount = allLevels.stream()
                .filter(level -> "active".equals(level.getStatus()))
                .count();
        
        long disabledCount = allLevels.stream()
                .filter(level -> "disabled".equals(level.getStatus()))
                .count();
        
        result.put("totalLevels", allLevels.size());
        result.put("activeLevels", activeCount);
        result.put("disabledLevels", disabledCount);
        result.put("levels", allLevels);
        
        return result;
    }
}
