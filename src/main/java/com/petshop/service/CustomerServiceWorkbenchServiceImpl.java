package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.AgentLoginRequest;
import com.petshop.dto.CustomerServiceQualityCheckRequest;
import com.petshop.dto.SessionAssignRequest;
import com.petshop.entity.CustomerServiceSession;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.CustomerServiceSessionMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class CustomerServiceWorkbenchServiceImpl extends ServiceImpl<CustomerServiceSessionMapper, CustomerServiceSession> implements CustomerServiceWorkbenchService {

    @Override
    public Map<String, Object> agentLogin(AgentLoginRequest request) {
        Map<String, Object> result = new HashMap<>();
        
        if (request.getAgentNo() == null || request.getAgentNo().isEmpty()) {
            throw new BusinessException("客服账号不能为空");
        }
        
        if (request.getPassword() == null || request.getPassword().isEmpty()) {
            throw new BusinessException("密码不能为空");
        }
        
        result.put("agentId", 1001L);
        result.put("agentNo", request.getAgentNo());
        result.put("agentName", "客服" + request.getAgentNo());
        result.put("token", UUID.randomUUID().toString());
        result.put("loginTime", LocalDateTime.now());
        result.put("deviceType", request.getDeviceType());
        
        return result;
    }

    @Override
    public List<CustomerServiceSession> getPendingSessions(Long agentId) {
        if (agentId == null) {
            throw new BusinessException("客服ID不能为空");
        }
        return baseMapper.findPendingSessionsByAgentId(agentId);
    }

    @Override
    @Transactional
    public boolean assignSession(SessionAssignRequest request, Long operatorId) {
        if (request.getSessionId() == null) {
            throw new BusinessException("会话ID不能为空");
        }
        if (request.getAgentId() == null) {
            throw new BusinessException("客服ID不能为空");
        }
        
        CustomerServiceSession session = getById(request.getSessionId());
        if (session == null) {
            throw new BusinessException("会话不存在");
        }
        
        if (!"waiting".equals(session.getStatus())) {
            throw new BusinessException("会话已被处理，无法分配");
        }
        
        int updated = baseMapper.assignSession(request.getSessionId(), request.getAgentId(), request.getAgentName());
        if (updated > 0) {
            CustomerServiceSession updateSession = new CustomerServiceSession();
            updateSession.setId(request.getSessionId());
            updateSession.setPriority(request.getPriority());
            updateSession.setRemark(request.getRemark());
            updateById(updateSession);
            return true;
        }
        return false;
    }

    @Override
    @Transactional
    public boolean takeOverSession(Long sessionId, Long agentId, String agentName) {
        if (sessionId == null) {
            throw new BusinessException("会话ID不能为空");
        }
        if (agentId == null) {
            throw new BusinessException("客服ID不能为空");
        }
        
        CustomerServiceSession session = getById(sessionId);
        if (session == null) {
            throw new BusinessException("会话不存在");
        }
        
        if ("completed".equals(session.getStatus()) || "closed".equals(session.getStatus())) {
            throw new BusinessException("会话已结束，无法接手");
        }
        
        int updated = baseMapper.assignSession(sessionId, agentId, agentName);
        if (updated > 0) {
            CustomerServiceSession updateSession = new CustomerServiceSession();
            updateSession.setId(sessionId);
            updateSession.setTransferCount(session.getTransferCount() != null ? session.getTransferCount() + 1 : 1);
            updateSession.setTransferReason("客服主动接手");
            updateById(updateSession);
            return true;
        }
        return false;
    }

    @Override
    @Transactional
    public boolean recordCall(Long sessionId, String recordingUrl, Integer duration) {
        if (sessionId == null) {
            throw new BusinessException("会话ID不能为空");
        }
        
        CustomerServiceSession session = getById(sessionId);
        if (session == null) {
            throw new BusinessException("会话不存在");
        }
        
        int updated = baseMapper.updateCallRecord(sessionId, recordingUrl, duration);
        return updated > 0;
    }

    @Override
    @Transactional
    public boolean performQualityCheck(Long sessionId, CustomerServiceQualityCheckRequest request) {
        if (sessionId == null) {
            throw new BusinessException("会话ID不能为空");
        }
        if (request.getQualityScore() == null) {
            throw new BusinessException("质检评分不能为空");
        }
        if (request.getQualityScore() < 1 || request.getQualityScore() > 5) {
            throw new BusinessException("质检评分必须在1-5之间");
        }
        
        CustomerServiceSession session = getById(sessionId);
        if (session == null) {
            throw new BusinessException("会话不存在");
        }
        
        if (session.getQualityScore() != null) {
            throw new BusinessException("该会话已完成质检");
        }
        
        int updated = baseMapper.updateQualityCheck(sessionId, request.getQualityScore(), 
                request.getQualityComment(), request.getQualityCheckerId());
        
        if (updated > 0) {
            CustomerServiceSession updateSession = new CustomerServiceSession();
            updateSession.setId(sessionId);
            updateSession.setQualityCheckTime(LocalDateTime.now());
            updateById(updateSession);
            return true;
        }
        return false;
    }

    @Override
    public CustomerServiceSession getSessionById(Long sessionId) {
        if (sessionId == null) {
            throw new BusinessException("会话ID不能为空");
        }
        CustomerServiceSession session = getById(sessionId);
        if (session == null) {
            throw new BusinessException("会话不存在");
        }
        return session;
    }

    @Override
    public List<CustomerServiceSession> getSessionsByAgent(Long agentId) {
        if (agentId == null) {
            throw new BusinessException("客服ID不能为空");
        }
        return baseMapper.findByAgentId(agentId);
    }

    @Override
    public List<CustomerServiceSession> getSessionsByUser(Long userId) {
        if (userId == null) {
            throw new BusinessException("用户ID不能为空");
        }
        return baseMapper.findByUserId(userId);
    }

    @Override
    public List<CustomerServiceSession> getSessionsByMerchant(Long merchantId) {
        if (merchantId == null) {
            throw new BusinessException("商家ID不能为空");
        }
        return baseMapper.findByMerchantId(merchantId);
    }

    @Override
    public List<CustomerServiceSession> getWaitingSessions() {
        return baseMapper.findWaitingSessions();
    }

    @Override
    public int getActiveSessionCount(Long agentId) {
        if (agentId == null) {
            throw new BusinessException("客服ID不能为空");
        }
        return baseMapper.countActiveByAgentId(agentId);
    }

    @Override
    public Map<String, Object> getAgentStatistics(Long agentId) {
        if (agentId == null) {
            throw new BusinessException("客服ID不能为空");
        }
        
        Map<String, Object> statistics = new HashMap<>();
        
        int activeCount = baseMapper.countActiveByAgentId(agentId);
        Double avgQualityScore = baseMapper.getAvgQualityScoreByAgentId(agentId);
        Double avgSatisfactionScore = baseMapper.getAvgSatisfactionScoreByAgentId(agentId);
        
        LambdaQueryWrapper<CustomerServiceSession> totalWrapper = new LambdaQueryWrapper<>();
        totalWrapper.eq(CustomerServiceSession::getAgentId, agentId);
        long totalCount = count(totalWrapper);
        
        LambdaQueryWrapper<CustomerServiceSession> completedWrapper = new LambdaQueryWrapper<>();
        completedWrapper.eq(CustomerServiceSession::getAgentId, agentId)
                .eq(CustomerServiceSession::getStatus, "completed");
        long completedCount = count(completedWrapper);
        
        statistics.put("activeSessionCount", activeCount);
        statistics.put("totalSessionCount", totalCount);
        statistics.put("completedSessionCount", completedCount);
        statistics.put("avgQualityScore", avgQualityScore != null ? Math.round(avgQualityScore * 100) / 100.0 : 0);
        statistics.put("avgSatisfactionScore", avgSatisfactionScore != null ? Math.round(avgSatisfactionScore * 100) / 100.0 : 0);
        
        return statistics;
    }

    @Override
    @Transactional
    public boolean closeSession(Long sessionId, String solution, Long operatorId) {
        if (sessionId == null) {
            throw new BusinessException("会话ID不能为空");
        }
        
        CustomerServiceSession session = getById(sessionId);
        if (session == null) {
            throw new BusinessException("会话不存在");
        }
        
        CustomerServiceSession updateSession = new CustomerServiceSession();
        updateSession.setId(sessionId);
        updateSession.setStatus("closed");
        updateSession.setSolution(solution);
        updateSession.setEndedAt(LocalDateTime.now());
        updateSession.setUpdatedAt(LocalDateTime.now());
        
        return updateById(updateSession);
    }

    @Override
    @Transactional
    public boolean transferSession(Long sessionId, Long targetAgentId, String transferReason, Long operatorId) {
        if (sessionId == null) {
            throw new BusinessException("会话ID不能为空");
        }
        if (targetAgentId == null) {
            throw new BusinessException("目标客服ID不能为空");
        }
        
        CustomerServiceSession session = getById(sessionId);
        if (session == null) {
            throw new BusinessException("会话不存在");
        }
        
        if ("completed".equals(session.getStatus()) || "closed".equals(session.getStatus())) {
            throw new BusinessException("会话已结束，无法转接");
        }
        
        CustomerServiceSession updateSession = new CustomerServiceSession();
        updateSession.setId(sessionId);
        updateSession.setAgentId(targetAgentId);
        updateSession.setStatus("transferred");
        updateSession.setTransferCount(session.getTransferCount() != null ? session.getTransferCount() + 1 : 1);
        updateSession.setTransferReason(transferReason);
        updateSession.setUpdatedAt(LocalDateTime.now());
        
        return updateById(updateSession);
    }
}
