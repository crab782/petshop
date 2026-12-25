package com.petshop.service.crm.impl;

import com.petshop.service.crm.CrmReputationIncentiveService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmReputationIncentive;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class CrmReputationIncentiveServiceImpl implements CrmReputationIncentiveService {

    @Override
    public Page<CrmReputationIncentive> getIncentivePage(Integer page, Integer size, String type, String status, String keyword) {
        return null;
    }

    @Override
    public List<CrmReputationIncentive> getActiveIncentives() {
        return List.of();
    }

    @Override
    public CrmReputationIncentive getIncentiveById(Integer id) {
        return null;
    }

    @Override
    public CrmReputationIncentive createIncentive(CrmReputationIncentive incentive) {
        return null;
    }

    @Override
    public CrmReputationIncentive updateIncentive(CrmReputationIncentive incentive) {
        return null;
    }

    @Override
    public void deleteIncentive(Integer id) {
        // TODO
    }

    @Override
    public void batchDeleteIncentives(List<Integer> ids) {
        // TODO
    }

    @Override
    public CrmReputationIncentive enableIncentive(Integer id) {
        return null;
    }

    @Override
    public CrmReputationIncentive disableIncentive(Integer id) {
        return null;
    }

    @Override
    public List<CrmReputationIncentive> getIncentivesByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<CrmReputationIncentive> getIncentivesByType(String type) {
        return List.of();
    }

    @Override
    public Map<String, Object> getIncentiveStatistics() {
        return Map.of();
    }

}