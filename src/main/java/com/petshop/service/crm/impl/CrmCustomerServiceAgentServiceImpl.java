package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmCustomerServiceAgent;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.crm.CrmCustomerServiceAgentMapper;
import com.petshop.service.crm.CrmCustomerServiceAgentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CrmCustomerServiceAgentServiceImpl implements CrmCustomerServiceAgentService {

    @Resource
    private CrmCustomerServiceAgentMapper agentMapper;

    @Override
    public CrmCustomerServiceAgent getAgentById(Integer id) {
        CrmCustomerServiceAgent agent = agentMapper.selectById(id);
        if (agent == null) {
            throw new ResourceNotFoundException("客服不存在");
        }
        return agent;
    }

    @Override
    public Page<CrmCustomerServiceAgent> getAgents(Integer page, Integer size, String status, String department, String keyword) {
        Page<CrmCustomerServiceAgent> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<CrmCustomerServiceAgent> wrapper = new LambdaQueryWrapper<>();
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmCustomerServiceAgent::getStatus, status);
        }
        
        if (department != null && !department.isEmpty()) {
            wrapper.eq(CrmCustomerServiceAgent::getDepartment, department);
        }
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(CrmCustomerServiceAgent::getName, keyword)
                    .or().like(CrmCustomerServiceAgent::getPhone, keyword)
                    .or().like(CrmCustomerServiceAgent::getEmail, keyword));
        }
        
        wrapper.orderByDesc(CrmCustomerServiceAgent::getCreatedAt);
        return agentMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public List<CrmCustomerServiceAgent> getAllActiveAgents() {
        LambdaQueryWrapper<CrmCustomerServiceAgent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmCustomerServiceAgent::getStatus, "active");
        return agentMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public CrmCustomerServiceAgent createAgent(CrmCustomerServiceAgent agent) {
        if (agent.getAgentNo() == null || agent.getAgentNo().isEmpty()) {
            agent.setAgentNo(generateAgentNo());
        }
        
        if (agent.getStatus() == null) {
            agent.setStatus("active");
        }
        
        if (agent.getMaxConcurrentTickets() == null) {
            agent.setMaxConcurrentTickets(10);
        }
        
        if (agent.getCurrentTickets() == null) {
            agent.setCurrentTickets(0);
        }
        
        if (agent.getTotalResolved() == null) {
            agent.setTotalResolved(0);
        }
        
        agentMapper.insert(agent);
        return agent;
    }

    @Override
    @Transactional
    public CrmCustomerServiceAgent updateAgent(CrmCustomerServiceAgent agent) {
        CrmCustomerServiceAgent existingAgent = getAgentById(agent.getId());
        
        if (agent.getName() != null) {
            existingAgent.setName(agent.getName());
        }
        if (agent.getAvatar() != null) {
            existingAgent.setAvatar(agent.getAvatar());
        }
        if (agent.getPhone() != null) {
            existingAgent.setPhone(agent.getPhone());
        }
        if (agent.getEmail() != null) {
            existingAgent.setEmail(agent.getEmail());
        }
        if (agent.getDepartment() != null) {
            existingAgent.setDepartment(agent.getDepartment());
        }
        if (agent.getPosition() != null) {
            existingAgent.setPosition(agent.getPosition());
        }
        if (agent.getMaxConcurrentTickets() != null) {
            existingAgent.setMaxConcurrentTickets(agent.getMaxConcurrentTickets());
        }
        
        agentMapper.updateById(existingAgent);
        return existingAgent;
    }

    @Override
    @Transactional
    public void deleteAgent(Integer id) {
        CrmCustomerServiceAgent agent = getAgentById(id);
        
        if (agent.getCurrentTickets() > 0) {
            throw new BadRequestException("该客服还有未完成的工单，无法删除");
        }
        
        agentMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteAgents(List<Integer> ids) {
        for (Integer id : ids) {
            CrmCustomerServiceAgent agent = agentMapper.selectById(id);
            if (agent != null && agent.getCurrentTickets() == 0) {
                agentMapper.deleteById(id);
            }
        }
    }

    @Override
    @Transactional
    public CrmCustomerServiceAgent updateAgentStatus(Integer agentId, String status) {
        CrmCustomerServiceAgent agent = getAgentById(agentId);
        agent.setStatus(status);
        agentMapper.updateById(agent);
        return agent;
    }

    @Override
    public Map<String, Object> getAgentStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        
        long totalAgents = agentMapper.selectCount(null);
        
        long activeAgents = agentMapper.selectCount(
            new LambdaQueryWrapper<CrmCustomerServiceAgent>()
                .eq(CrmCustomerServiceAgent::getStatus, "active")
        );
        
        List<CrmCustomerServiceAgent> allAgents = agentMapper.selectList(null);
        int totalTickets = allAgents.stream()
                .mapToInt(a -> a.getCurrentTickets() != null ? a.getCurrentTickets() : 0)
                .sum();
        
        int totalResolved = allAgents.stream()
                .mapToInt(a -> a.getTotalResolved() != null ? a.getTotalResolved() : 0)
                .sum();
        
        double avgSatisfaction = allAgents.stream()
                .filter(a -> a.getAvgSatisfaction() != null)
                .mapToDouble(CrmCustomerServiceAgent::getAvgSatisfaction)
                .average()
                .orElse(0.0);
        
        statistics.put("totalAgents", totalAgents);
        statistics.put("activeAgents", activeAgents);
        statistics.put("totalTickets", totalTickets);
        statistics.put("totalResolved", totalResolved);
        statistics.put("avgSatisfaction", avgSatisfaction);
        
        Map<String, Long> departmentDistribution = allAgents.stream()
                .filter(a -> a.getDepartment() != null)
                .collect(Collectors.groupingBy(CrmCustomerServiceAgent::getDepartment, Collectors.counting()));
        statistics.put("departmentDistribution", departmentDistribution);
        
        return statistics;
    }

    @Override
    public List<CrmCustomerServiceAgent> getAvailableAgents() {
        LambdaQueryWrapper<CrmCustomerServiceAgent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmCustomerServiceAgent::getStatus, "active")
                .and(w -> w.ltSql("current_tickets", "max_concurrent_tickets")
                        .or().isNull(CrmCustomerServiceAgent::getCurrentTickets));
        return agentMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public CrmCustomerServiceAgent assignTicketToAgent(Integer agentId, Integer ticketId) {
        CrmCustomerServiceAgent agent = getAgentById(agentId);
        
        if (!"active".equals(agent.getStatus())) {
            throw new BadRequestException("客服当前不可用");
        }
        
        if (agent.getCurrentTickets() >= agent.getMaxConcurrentTickets()) {
            throw new BadRequestException("客服当前工单已满");
        }
        
        agent.setCurrentTickets(agent.getCurrentTickets() + 1);
        agentMapper.updateById(agent);
        
        return agent;
    }

    private String generateAgentNo() {
        return "A" + System.currentTimeMillis() + new Random().nextInt(1000);
    }
}
