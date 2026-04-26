package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmCustomerServiceTicket;

import java.util.List;
import java.util.Map;

public interface CrmCustomerServiceTicketService {

    CrmCustomerServiceTicket getTicketById(Integer id);

    Page<CrmCustomerServiceTicket> getTickets(Integer page, Integer size, String status, String priority, String keyword);

    CrmCustomerServiceTicket createTicket(CrmCustomerServiceTicket ticket);

    CrmCustomerServiceTicket assignTicket(Integer ticketId, Integer agentId);

    CrmCustomerServiceTicket resolveTicket(Integer ticketId, String responseContent);

    CrmCustomerServiceTicket updateTicketStatus(Integer ticketId, String status);

    void deleteTicket(Integer id);

    void batchDeleteTickets(List<Integer> ids);

    Map<String, Object> getTicketStatistics();

    List<CrmCustomerServiceTicket> getUnassignedTickets();

    List<CrmCustomerServiceTicket> getAgentTickets(Integer agentId, String status);

    CrmCustomerServiceTicket addSatisfaction(Integer ticketId, Integer score, String comment);
}
