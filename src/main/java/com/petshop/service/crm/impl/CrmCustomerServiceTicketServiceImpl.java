package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmCustomerServiceTicket;
import com.petshop.entity.crm.CrmCustomerServiceAgent;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.crm.CrmCustomerServiceTicketMapper;
import com.petshop.mapper.crm.CrmCustomerServiceAgentMapper;
import com.petshop.service.crm.CrmCustomerServiceTicketService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CrmCustomerServiceTicketServiceImpl implements CrmCustomerServiceTicketService {

    @Resource
    private CrmCustomerServiceTicketMapper ticketMapper;

    @Resource
    private CrmCustomerServiceAgentMapper agentMapper;

    @Override
    public CrmCustomerServiceTicket getTicketById(Integer id) {
        CrmCustomerServiceTicket ticket = ticketMapper.selectById(id);
        if (ticket == null) {
            throw new ResourceNotFoundException("工单不存在");
        }
        return ticket;
    }

    @Override
    public Page<CrmCustomerServiceTicket> getTickets(Integer page, Integer size, String status, String priority, String keyword) {
        Page<CrmCustomerServiceTicket> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<CrmCustomerServiceTicket> wrapper = new LambdaQueryWrapper<>();
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmCustomerServiceTicket::getStatus, status);
        }
        
        if (priority != null && !priority.isEmpty()) {
            wrapper.eq(CrmCustomerServiceTicket::getPriority, priority);
        }
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(CrmCustomerServiceTicket::getTitle, keyword)
                    .or().like(CrmCustomerServiceTicket::getContent, keyword)
                    .or().like(CrmCustomerServiceTicket::getCustomerName, keyword)
                    .or().like(CrmCustomerServiceTicket::getTicketNo, keyword));
        }
        
        wrapper.orderByDesc(CrmCustomerServiceTicket::getCreatedAt);
        return ticketMapper.selectPage(pageParam, wrapper);
    }

    @Override
    @Transactional
    public CrmCustomerServiceTicket createTicket(CrmCustomerServiceTicket ticket) {
        if (ticket.getTicketNo() == null || ticket.getTicketNo().isEmpty()) {
            ticket.setTicketNo(generateTicketNo());
        }
        
        if (ticket.getStatus() == null) {
            ticket.setStatus("pending");
        }
        
        if (ticket.getPriority() == null) {
            ticket.setPriority("normal");
        }
        
        ticketMapper.insert(ticket);
        return ticket;
    }

    @Override
    @Transactional
    public CrmCustomerServiceTicket assignTicket(Integer ticketId, Integer agentId) {
        CrmCustomerServiceTicket ticket = getTicketById(ticketId);
        CrmCustomerServiceAgent agent = agentMapper.selectById(agentId);
        
        if (agent == null) {
            throw new ResourceNotFoundException("客服不存在");
        }
        
        if (!"active".equals(agent.getStatus())) {
            throw new BadRequestException("客服当前不可用");
        }
        
        if (agent.getCurrentTickets() >= agent.getMaxConcurrentTickets()) {
            throw new BadRequestException("客服当前工单已满");
        }
        
        ticket.setAgentId(agentId);
        ticket.setAgentName(agent.getName());
        ticket.setStatus("assigned");
        ticketMapper.updateById(ticket);
        
        agent.setCurrentTickets(agent.getCurrentTickets() + 1);
        agentMapper.updateById(agent);
        
        return ticket;
    }

    @Override
    @Transactional
    public CrmCustomerServiceTicket resolveTicket(Integer ticketId, String responseContent) {
        CrmCustomerServiceTicket ticket = getTicketById(ticketId);
        
        ticket.setResponseContent(responseContent);
        ticket.setResponseTime(LocalDateTime.now());
        ticket.setResolveTime(LocalDateTime.now());
        ticket.setStatus("resolved");
        ticketMapper.updateById(ticket);
        
        if (ticket.getAgentId() != null) {
            CrmCustomerServiceAgent agent = agentMapper.selectById(ticket.getAgentId());
            if (agent != null) {
                agent.setCurrentTickets(Math.max(0, agent.getCurrentTickets() - 1));
                agent.setTotalResolved(agent.getTotalResolved() + 1);
                agentMapper.updateById(agent);
            }
        }
        
        return ticket;
    }

    @Override
    @Transactional
    public CrmCustomerServiceTicket updateTicketStatus(Integer ticketId, String status) {
        CrmCustomerServiceTicket ticket = getTicketById(ticketId);
        ticket.setStatus(status);
        ticketMapper.updateById(ticket);
        return ticket;
    }

    @Override
    @Transactional
    public void deleteTicket(Integer id) {
        ticketMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteTickets(List<Integer> ids) {
        ticketMapper.deleteBatchIds(ids);
    }

    @Override
    public Map<String, Object> getTicketStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        
        long totalTickets = ticketMapper.selectCount(null);
        
        long pendingTickets = ticketMapper.selectCount(
            new LambdaQueryWrapper<CrmCustomerServiceTicket>()
                .eq(CrmCustomerServiceTicket::getStatus, "pending")
        );
        
        long assignedTickets = ticketMapper.selectCount(
            new LambdaQueryWrapper<CrmCustomerServiceTicket>()
                .eq(CrmCustomerServiceTicket::getStatus, "assigned")
        );
        
        long resolvedTickets = ticketMapper.selectCount(
            new LambdaQueryWrapper<CrmCustomerServiceTicket>()
                .eq(CrmCustomerServiceTicket::getStatus, "resolved")
        );
        
        List<CrmCustomerServiceTicket> allTickets = ticketMapper.selectList(null);
        double avgSatisfaction = allTickets.stream()
                .filter(t -> t.getSatisfactionScore() != null)
                .mapToInt(CrmCustomerServiceTicket::getSatisfactionScore)
                .average()
                .orElse(0.0);
        
        statistics.put("totalTickets", totalTickets);
        statistics.put("pendingTickets", pendingTickets);
        statistics.put("assignedTickets", assignedTickets);
        statistics.put("resolvedTickets", resolvedTickets);
        statistics.put("avgSatisfaction", avgSatisfaction);
        
        Map<String, Long> priorityDistribution = allTickets.stream()
                .collect(Collectors.groupingBy(CrmCustomerServiceTicket::getPriority, Collectors.counting()));
        statistics.put("priorityDistribution", priorityDistribution);
        
        Map<String, Long> statusDistribution = allTickets.stream()
                .collect(Collectors.groupingBy(CrmCustomerServiceTicket::getStatus, Collectors.counting()));
        statistics.put("statusDistribution", statusDistribution);
        
        return statistics;
    }

    @Override
    public List<CrmCustomerServiceTicket> getUnassignedTickets() {
        LambdaQueryWrapper<CrmCustomerServiceTicket> wrapper = new LambdaQueryWrapper<>();
        wrapper.isNull(CrmCustomerServiceTicket::getAgentId)
                .or().eq(CrmCustomerServiceTicket::getStatus, "pending")
                .orderByAsc(CrmCustomerServiceTicket::getCreatedAt);
        return ticketMapper.selectList(wrapper);
    }

    @Override
    public List<CrmCustomerServiceTicket> getAgentTickets(Integer agentId, String status) {
        LambdaQueryWrapper<CrmCustomerServiceTicket> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmCustomerServiceTicket::getAgentId, agentId);
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmCustomerServiceTicket::getStatus, status);
        }
        
        wrapper.orderByDesc(CrmCustomerServiceTicket::getCreatedAt);
        return ticketMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public CrmCustomerServiceTicket addSatisfaction(Integer ticketId, Integer score, String comment) {
        CrmCustomerServiceTicket ticket = getTicketById(ticketId);
        
        if (score < 1 || score > 5) {
            throw new BadRequestException("满意度评分必须在 1-5 之间");
        }
        
        ticket.setSatisfactionScore(score);
        ticket.setSatisfactionComment(comment);
        ticketMapper.updateById(ticket);
        
        return ticket;
    }

    private String generateTicketNo() {
        return "T" + System.currentTimeMillis() + new Random().nextInt(1000);
    }
}
