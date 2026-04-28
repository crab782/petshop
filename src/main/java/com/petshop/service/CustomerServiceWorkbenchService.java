package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.AgentLoginRequest;
import com.petshop.dto.CustomerServiceQualityCheckRequest;
import com.petshop.dto.SessionAssignRequest;
import com.petshop.entity.CustomerServiceSession;

import java.util.List;
import java.util.Map;

public interface CustomerServiceWorkbenchService extends IService<CustomerServiceSession> {

    Map<String, Object> agentLogin(AgentLoginRequest request);

    List<CustomerServiceSession> getPendingSessions(Long agentId);

    boolean assignSession(SessionAssignRequest request, Long operatorId);

    boolean takeOverSession(Long sessionId, Long agentId, String agentName);

    boolean recordCall(Long sessionId, String recordingUrl, Integer duration);

    boolean performQualityCheck(Long sessionId, CustomerServiceQualityCheckRequest request);

    CustomerServiceSession getSessionById(Long sessionId);

    List<CustomerServiceSession> getSessionsByAgent(Long agentId);

    List<CustomerServiceSession> getSessionsByUser(Long userId);

    List<CustomerServiceSession> getSessionsByMerchant(Long merchantId);

    List<CustomerServiceSession> getWaitingSessions();

    int getActiveSessionCount(Long agentId);

    Map<String, Object> getAgentStatistics(Long agentId);

    boolean closeSession(Long sessionId, String solution, Long operatorId);

    boolean transferSession(Long sessionId, Long targetAgentId, String transferReason, Long operatorId);
}
