package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmCustomerServiceAgent;

import java.util.List;
import java.util.Map;

public interface CrmCustomerServiceAgentService {

    CrmCustomerServiceAgent getAgentById(Integer id);

    Page<CrmCustomerServiceAgent> getAgents(Integer page, Integer size, String status, String department, String keyword);

    List<CrmCustomerServiceAgent> getAllActiveAgents();

    CrmCustomerServiceAgent createAgent(CrmCustomerServiceAgent agent);

    CrmCustomerServiceAgent updateAgent(CrmCustomerServiceAgent agent);

    void deleteAgent(Integer id);

    void batchDeleteAgents(List<Integer> ids);

    CrmCustomerServiceAgent updateAgentStatus(Integer agentId, String status);

    Map<String, Object> getAgentStatistics();

    List<CrmCustomerServiceAgent> getAvailableAgents();

    CrmCustomerServiceAgent assignTicketToAgent(Integer agentId, Integer ticketId);
}
