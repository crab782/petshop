package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmReputationIncentive;

import java.util.List;
import java.util.Map;

public interface CrmReputationIncentiveService {

    Page<CrmReputationIncentive> getIncentivePage(Integer page, Integer size, String type, String status, String keyword);

    List<CrmReputationIncentive> getActiveIncentives();

    CrmReputationIncentive getIncentiveById(Integer id);

    CrmReputationIncentive createIncentive(CrmReputationIncentive incentive);

    CrmReputationIncentive updateIncentive(CrmReputationIncentive incentive);

    void deleteIncentive(Integer id);

    void batchDeleteIncentives(List<Integer> ids);

    CrmReputationIncentive enableIncentive(Integer id);

    CrmReputationIncentive disableIncentive(Integer id);

    List<CrmReputationIncentive> getIncentivesByMerchantId(Integer merchantId);

    List<CrmReputationIncentive> getIncentivesByType(String type);

    Map<String, Object> getIncentiveStatistics();
}
