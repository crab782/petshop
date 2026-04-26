package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmCustomerServiceSatisfaction;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface CrmCustomerServiceSatisfactionService {

    CrmCustomerServiceSatisfaction getSatisfactionById(Integer id);

    Page<CrmCustomerServiceSatisfaction> getSatisfactions(Integer page, Integer size, Integer agentId, Integer score, LocalDate startDate, LocalDate endDate);

    CrmCustomerServiceSatisfaction createSatisfaction(CrmCustomerServiceSatisfaction satisfaction);

    void deleteSatisfaction(Integer id);

    void batchDeleteSatisfactions(List<Integer> ids);

    Map<String, Object> getSatisfactionOverview();

    Map<String, Object> getAgentPerformance(Integer agentId);

    List<Map<String, Object>> getSatisfactionTrends(LocalDate startDate, LocalDate endDate, String groupBy);

    Map<String, Object> getAgentStatistics(Integer agentId);

    CrmCustomerServiceSatisfaction replySatisfaction(Integer satisfactionId, String replyContent);
}
