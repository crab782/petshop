package com.petshop.service.impl.operations;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ServiceDisputeServiceImpl implements ServiceDisputeService {

    @Override
    public ApiResponse<Map<String, Object>> getServiceDisputePage(Long merchantId, Long userId, Integer status, Integer disputeType, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<ServiceDispute> getServiceDisputeDetail(Long id) {
        return null;
    }

    @Override
    public ApiResponse<ServiceDispute> createServiceDispute(ServiceDispute serviceDispute) {
        return null;
    }

    @Override
    public ApiResponse<String> updateServiceDispute(ServiceDispute serviceDispute) {
        return null;
    }

    @Override
    public ApiResponse<String> deleteServiceDispute(Long id) {
        return null;
    }

    @Override
    public ApiResponse<String> acceptDispute(Long id, Long handlerId, String opinion) {
        return null;
    }

    @Override
    public ApiResponse<String> handleDispute(Long id, Long handlerId, Integer result,
                                      BigDecimal refundAmount,
                                      BigDecimal compensationAmount,
                                      String description) {
        return null;
    }

    @Override
    public ApiResponse<String> cancelDispute(Long id, Long userId, String reason) {
        return null;
    }

    @Override
    public ApiResponse<String> addProcessRecord(DisputeProcess disputeProcess) {
        return null;
    }

    @Override
    public ApiResponse<List<DisputeProcess>> getProcessRecords(Long disputeId) {
        return List.of();
    }

    @Override
    public ApiResponse<List<ServiceDispute>> getPendingDisputes() {
        return List.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> getDisputeStatistics(Long merchantId) {
        return Map.of();
    }

    @Override
    public ApiResponse<String> assignHandler(Long id, Long handlerId, String handlerName, Integer handlerType) {
        return null;
    }

    @Override
    public ApiResponse<String> auditDispute(Long id, Long auditorId, Integer auditResult, String auditOpinion) {
        return null;
    }

    @Override
    public ApiResponse<String> mediateDispute(Long id, Long handlerId, Integer mediationResult,
                                       String mediationOpinion, BigDecimal refundAmount) {
        return null;
    }

    @Override
    public ApiResponse<String> arbitrateDispute(Long id, Long arbitratorId, Integer arbitrationResult,
                                         String arbitrationOpinion, BigDecimal refundAmount,
                                         BigDecimal compensationAmount) {
        return null;
    }

    @Override
    public ApiResponse<String> merchantResponse(Long id, Long merchantId, String response, String responseAttachments) {
        return null;
    }

    @Override
    public ApiResponse<String> confirmResult(Long id, Long userId, Integer satisfaction) {
        return null;
    }

    @Override
    public ApiResponse<String> closeDispute(Long id, Long operatorId, String closeReason) {
        return null;
    }

    @Override
    public ApiResponse<String> batchAssignHandler(List<Long> ids, Long handlerId, String handlerName) {
        return null;
    }

    @Override
    public ApiResponse<List<ServiceDispute>> getMerchantDisputes(Long merchantId, Integer status) {
        return List.of();
    }

    @Override
    public ApiResponse<List<ServiceDispute>> getUserDisputes(Long userId, Integer status) {
        return List.of();
    }
}
