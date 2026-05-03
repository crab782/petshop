package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmReputationIncentive;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.crm.CrmReputationIncentiveMapper;
import com.petshop.service.crm.CrmReputationIncentiveService;
import jakarta.annotation.Resource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class CrmReputationIncentiveServiceImpl implements CrmReputationIncentiveService {

    @Resource
    private CrmReputationIncentiveMapper crmReputationIncentiveMapper;

    @Override
    public Page<CrmReputationIncentive> getIncentivePage(Integer page, Integer size, String type, String status, String keyword) {
        Page<CrmReputationIncentive> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<CrmReputationIncentive> wrapper = new LambdaQueryWrapper<>();
        if (type != null && !type.isEmpty()) {
            wrapper.eq(CrmReputationIncentive::getType, type);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmReputationIncentive::getStatus, status);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(CrmReputationIncentive::getName, keyword);
        }
        wrapper.orderByDesc(CrmReputationIncentive::getCreatedAt);
        return crmReputationIncentiveMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public List<CrmReputationIncentive> getActiveIncentives() {
        return crmReputationIncentiveMapper.selectActiveIncentives();
    }

    @Override
    public CrmReputationIncentive getIncentiveById(Integer id) {
        CrmReputationIncentive incentive = crmReputationIncentiveMapper.selectByIdWithDetails(id);
        if (incentive == null) {
            throw new ResourceNotFoundException("激励策略不存在");
        }
        return incentive;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmReputationIncentive createIncentive(CrmReputationIncentive incentive) {
        if (incentive.getStartDate() == null) {
            incentive.setStartDate(LocalDateTime.now());
        }
        if (incentive.getEndDate() == null) {
            incentive.setEndDate(incentive.getStartDate().plusMonths(3));
        }
        
        incentive.setStatus("active");
        incentive.setUsedDailyCount(0);
        incentive.setUsedTotalCount(0);
        
        crmReputationIncentiveMapper.insert(incentive);
        log.info("创建激励策略成功，ID: {}, 名称：{}", incentive.getId(), incentive.getName());
        return incentive;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmReputationIncentive updateIncentive(CrmReputationIncentive incentive) {
        CrmReputationIncentive existing = getIncentiveById(incentive.getId());
        
        if (existing.getStatus().equals("inactive") && !incentive.getStatus().equals("inactive")) {
            incentive.setUsedDailyCount(0);
        }
        
        crmReputationIncentiveMapper.updateById(incentive);
        log.info("更新激励策略成功，ID: {}", incentive.getId());
        return incentive;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteIncentive(Integer id) {
        CrmReputationIncentive incentive = getIncentiveById(id);
        crmReputationIncentiveMapper.deleteById(incentive);
        log.info("删除激励策略成功，ID: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDeleteIncentives(List<Integer> ids) {
        for (Integer id : ids) {
            deleteIncentive(id);
        }
        log.info("批量删除激励策略成功，数量：{}", ids.size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmReputationIncentive enableIncentive(Integer id) {
        CrmReputationIncentive incentive = getIncentiveById(id);
        incentive.setStatus("active");
        incentive.setUsedDailyCount(0);
        crmReputationIncentiveMapper.updateById(incentive);
        log.info("启用激励策略成功，ID: {}", id);
        return incentive;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmReputationIncentive disableIncentive(Integer id) {
        CrmReputationIncentive incentive = getIncentiveById(id);
        incentive.setStatus("inactive");
        crmReputationIncentiveMapper.updateById(incentive);
        log.info("禁用激励策略成功，ID: {}", id);
        return incentive;
    }

    @Override
    public List<CrmReputationIncentive> getIncentivesByMerchantId(Integer merchantId) {
        return crmReputationIncentiveMapper.selectByMerchantId(merchantId);
    }

    @Override
    public List<CrmReputationIncentive> getIncentivesByType(String type) {
        return crmReputationIncentiveMapper.selectByType(type);
    }

    @Override
    public Map<String, Object> getIncentiveStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("activeCount", crmReputationIncentiveMapper.countActiveIncentives());
        stats.put("inactiveCount", crmReputationIncentiveMapper.countInactiveIncentives());
        return stats;
    }
}
