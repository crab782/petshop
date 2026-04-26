package com.petshop.service.operations.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.DisputeProcess;
import com.petshop.entity.ServiceDispute;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.DisputeProcessMapper;
import com.petshop.mapper.ServiceDisputeMapper;
import com.petshop.service.operations.ServiceDisputeService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 服务纠纷管理 Service 实现类
 */
@Slf4j
@Service
@Transactional(rollbackFor = Exception.class)
public class ServiceDisputeServiceImpl extends ServiceImpl<ServiceDisputeMapper, ServiceDispute> implements ServiceDisputeService {

    private final ServiceDisputeMapper serviceDisputeMapper;
    private final DisputeProcessMapper disputeProcessMapper;

    public ServiceDisputeServiceImpl(ServiceDisputeMapper serviceDisputeMapper,
                                     DisputeProcessMapper disputeProcessMapper) {
        this.serviceDisputeMapper = serviceDisputeMapper;
        this.disputeProcessMapper = disputeProcessMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Object>> getServiceDisputePage(Long merchantId, Long userId, Integer status, Integer disputeType, Integer pageNum, Integer pageSize) {
        Page<ServiceDispute> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ServiceDispute> wrapper = new LambdaQueryWrapper<>();

        if (merchantId != null) {
            wrapper.eq(ServiceDispute::getMerchantId, merchantId);
        }
        if (userId != null) {
            wrapper.eq(ServiceDispute::getUserId, userId);
        }
        if (status != null) {
            wrapper.eq(ServiceDispute::getStatus, status);
        }
        if (disputeType != null) {
            wrapper.eq(ServiceDispute::getDisputeType, disputeType);
        }

        wrapper.orderByDesc(ServiceDispute::getCreatedAt);

        Page<ServiceDispute> resultPage = serviceDisputeMapper.selectPage(page, wrapper);

        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);

        return ApiResponse.success(response);
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<ServiceDispute> getServiceDisputeDetail(Long id) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }
        return ApiResponse.success(dispute);
    }

    @Override
    @Transactional
    public ApiResponse<ServiceDispute> createServiceDispute(ServiceDispute serviceDispute) {
        serviceDispute.setStatus("pending");
        serviceDispute.setCreatedAt(LocalDateTime.now());
        serviceDispute.setUpdatedAt(LocalDateTime.now());

        serviceDisputeMapper.insert(serviceDispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(serviceDispute.getId());
        process.setProcessType("user_submit");
        process.setContent("用户提交纠纷申请：" + serviceDispute.getDescription());
        process.setOperatorId(serviceDispute.getUserId());
        process.setOperatorType("user");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("创建纠纷记录成功，纠纷 ID: {}", serviceDispute.getId());
        return ApiResponse.success(serviceDispute);
    }

    @Override
    @Transactional
    public ApiResponse<String> updateServiceDispute(ServiceDispute serviceDispute) {
        ServiceDispute existing = serviceDisputeMapper.selectById(serviceDispute.getId());
        if (existing == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        serviceDispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(serviceDispute);

        return ApiResponse.success("更新成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> deleteServiceDispute(Long id) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        if (!"resolved".equals(dispute.getStatus()) && !"closed".equals(dispute.getStatus())) {
            return ApiResponse.error("只能删除已解决或已关闭的纠纷");
        }

        serviceDisputeMapper.deleteById(id);

        LambdaQueryWrapper<DisputeProcess> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DisputeProcess::getDisputeId, id);
        disputeProcessMapper.delete(wrapper);

        log.info("删除纠纷记录成功，纠纷 ID: {}", id);
        return ApiResponse.success("删除成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> acceptDispute(Long id, Long handlerId, String opinion) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        if (!"pending".equals(dispute.getStatus())) {
            return ApiResponse.error("该纠纷已被受理");
        }

        dispute.setStatus("mediation");
        dispute.setHandlerId(handlerId);
        dispute.setHandleTime(LocalDateTime.now());
        dispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(dispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(id);
        process.setProcessType("platform_accept");
        process.setContent("平台客服受理纠纷，处理意见：" + opinion);
        process.setOperatorId(handlerId);
        process.setOperatorType("platform");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("受理纠纷成功，纠纷 ID: {}, 处理人 ID: {}", id, handlerId);
        return ApiResponse.success("受理成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> handleDispute(Long id, Long handlerId, Integer result,
                                            BigDecimal refundAmount,
                                            BigDecimal compensationAmount,
                                            String description) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        String handleResult;
        switch (result) {
            case 1:
                handleResult = "negotiated";
                break;
            case 2:
                handleResult = "arbitrated_success";
                break;
            case 3:
                handleResult = "arbitrated_fail";
                break;
            default:
                return ApiResponse.error("无效的处理结果");
        }

        dispute.setStatus("resolved");
        dispute.setHandleResult(handleResult);
        dispute.setHandleResult(description);
        dispute.setRefundAmount(refundAmount);
        dispute.setCompensationAmount(compensationAmount);
        dispute.setHandlerId(handlerId);
        dispute.setHandleTime(LocalDateTime.now());
        dispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(dispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(id);
        process.setProcessType("arbitration");
        process.setContent("平台仲裁员作出裁决：" + description);
        process.setOperatorId(handlerId);
        process.setOperatorType("platform");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("处理纠纷成功，纠纷 ID: {}, 处理结果：{}", id, handleResult);
        return ApiResponse.success("处理成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> cancelDispute(Long id, Long userId, String reason) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        if (!dispute.getUserId().equals(userId)) {
            return ApiResponse.error("无权取消该纠纷");
        }

        if ("resolved".equals(dispute.getStatus()) || "closed".equals(dispute.getStatus())) {
            return ApiResponse.error("该纠纷已完成或已关闭，无法取消");
        }

        dispute.setStatus("cancelled");
        dispute.setCloseReason(reason);
        dispute.setCloseTime(LocalDateTime.now());
        dispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(dispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(id);
        process.setProcessType("user_cancel");
        process.setContent("用户撤回纠纷申请，原因：" + reason);
        process.setOperatorId(userId);
        process.setOperatorType("user");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("取消纠纷成功，纠纷 ID: {}, 取消原因：{}", id, reason);
        return ApiResponse.success("取消成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> addProcessRecord(DisputeProcess disputeProcess) {
        disputeProcess.setCreatedAt(LocalDateTime.now());
        disputeProcessMapper.insert(disputeProcess);

        ServiceDispute dispute = serviceDisputeMapper.selectById(disputeProcess.getDisputeId());
        if (dispute != null) {
            String processType = disputeProcess.getProcessType();
            if ("mediation".equals(processType)) {
                dispute.setStatus("mediation");
            } else if ("arbitration".equals(processType)) {
                dispute.setStatus("arbitration");
            }
            dispute.setUpdatedAt(LocalDateTime.now());
            serviceDisputeMapper.updateById(dispute);
        }

        return ApiResponse.success("添加成功");
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<List<DisputeProcess>> getProcessRecords(Long disputeId) {
        LambdaQueryWrapper<DisputeProcess> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DisputeProcess::getDisputeId, disputeId);
        wrapper.orderByAsc(DisputeProcess::getCreatedAt);

        List<DisputeProcess> records = disputeProcessMapper.selectList(wrapper);
        return ApiResponse.success(records);
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<List<ServiceDispute>> getPendingDisputes() {
        LambdaQueryWrapper<ServiceDispute> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ServiceDispute::getStatus, "pending");
        wrapper.orderByAsc(ServiceDispute::getCreatedAt);

        List<ServiceDispute> disputes = serviceDisputeMapper.selectList(wrapper);
        return ApiResponse.success(disputes);
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Object>> getDisputeStatistics(Long merchantId) {
        LambdaQueryWrapper<ServiceDispute> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(ServiceDispute::getMerchantId, merchantId);
        }

        List<ServiceDispute> allDisputes = serviceDisputeMapper.selectList(wrapper);

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", allDisputes.size());

        long pending = allDisputes.stream().filter(d -> "pending".equals(d.getStatus())).count();
        long mediation = allDisputes.stream().filter(d -> "mediation".equals(d.getStatus())).count();
        long arbitration = allDisputes.stream().filter(d -> "arbitration".equals(d.getStatus())).count();
        long resolved = allDisputes.stream().filter(d -> "resolved".equals(d.getStatus())).count();
        long closed = allDisputes.stream().filter(d -> "closed".equals(d.getStatus())).count();
        long cancelled = allDisputes.stream().filter(d -> "cancelled".equals(d.getStatus())).count();

        stats.put("pending", pending);
        stats.put("mediation", mediation);
        stats.put("arbitration", arbitration);
        stats.put("resolved", resolved);
        stats.put("closed", closed);
        stats.put("cancelled", cancelled);

        BigDecimal totalRefund = allDisputes.stream()
                .filter(d -> d.getRefundAmount() != null)
                .map(ServiceDispute::getRefundAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.put("totalRefund", totalRefund);

        BigDecimal totalCompensation = allDisputes.stream()
                .filter(d -> d.getCompensationAmount() != null)
                .map(ServiceDispute::getCompensationAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.put("totalCompensation", totalCompensation);

        Map<String, Long> typeStats = allDisputes.stream()
                .collect(Collectors.groupingBy(ServiceDispute::getDisputeType, Collectors.counting()));
        stats.put("typeStats", typeStats);

        return ApiResponse.success(stats);
    }

    @Override
    @Transactional
    public ApiResponse<String> assignHandler(Long id, Long handlerId, String handlerName, Integer handlerType) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        dispute.setHandlerId(handlerId);
        dispute.setHandlerName(handlerName);
        dispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(dispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(id);
        process.setProcessType("assign_handler");
        process.setContent("分配处理人：" + handlerName + "，处理人类型：" + (handlerType == 1 ? "客服" : "仲裁员"));
        process.setOperatorId(handlerId);
        process.setOperatorType("platform");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("分配处理人成功，纠纷 ID: {}, 处理人 ID: {}", id, handlerId);
        return ApiResponse.success("分配成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> auditDispute(Long id, Long auditorId, Integer auditResult, String auditOpinion) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        if (auditResult == 1) {
            dispute.setStatus("pending");
        } else if (auditResult == 2) {
            dispute.setStatus("rejected");
            dispute.setCloseReason(auditOpinion);
            dispute.setCloseTime(LocalDateTime.now());
        } else {
            return ApiResponse.error("无效的审核结果");
        }

        dispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(dispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(id);
        process.setProcessType("audit");
        process.setContent("平台审核纠纷，审核结果：" + (auditResult == 1 ? "通过" : "驳回") + "，审核意见：" + auditOpinion);
        process.setOperatorId(auditorId);
        process.setOperatorType("platform");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("审核纠纷成功，纠纷 ID: {}, 审核结果：{}", id, auditResult == 1 ? "通过" : "驳回");
        return ApiResponse.success("审核成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> mediateDispute(Long id, Long handlerId, Integer mediationResult,
                                              String mediationOpinion, BigDecimal refundAmount) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        if (mediationResult == 1) {
            dispute.setStatus("resolved");
            dispute.setHandleResult("negotiated");
            dispute.setRefundAmount(refundAmount);
        } else if (mediationResult == 2) {
            dispute.setStatus("arbitration");
        } else {
            return ApiResponse.error("无效的协调结果");
        }

        dispute.setMediationRecord(mediationOpinion);
        dispute.setHandlerId(handlerId);
        dispute.setHandleTime(LocalDateTime.now());
        dispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(dispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(id);
        process.setProcessType("mediation");
        process.setContent("平台协调纠纷，协调结果：" + (mediationResult == 1 ? "协商成功" : "协商失败") + "，协调意见：" + mediationOpinion);
        process.setOperatorId(handlerId);
        process.setOperatorType("platform");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("协调纠纷成功，纠纷 ID: {}, 协调结果：{}", id, mediationResult == 1 ? "协商成功" : "协商失败");
        return ApiResponse.success("协调成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> arbitrateDispute(Long id, Long arbitratorId, Integer arbitrationResult,
                                                String arbitrationOpinion, BigDecimal refundAmount,
                                                BigDecimal compensationAmount) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        String handleResult;
        switch (arbitrationResult) {
            case 1:
                handleResult = "support_user";
                break;
            case 2:
                handleResult = "support_merchant";
                break;
            case 3:
                handleResult = "partial_support";
                break;
            default:
                return ApiResponse.error("无效的仲裁结果");
        }

        dispute.setStatus("resolved");
        dispute.setHandleResult(handleResult);
        dispute.setArbitrationRecord(arbitrationOpinion);
        dispute.setRefundAmount(refundAmount);
        dispute.setCompensationAmount(compensationAmount);
        dispute.setHandlerId(arbitratorId);
        dispute.setHandleTime(LocalDateTime.now());
        dispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(dispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(id);
        process.setProcessType("arbitration");
        process.setContent("平台仲裁纠纷，仲裁结果：" + handleResult + "，仲裁意见：" + arbitrationOpinion);
        process.setOperatorId(arbitratorId);
        process.setOperatorType("platform");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("仲裁纠纷成功，纠纷 ID: {}, 仲裁结果：{}", id, handleResult);
        return ApiResponse.success("仲裁成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> merchantResponse(Long id, Long merchantId, String response, String responseAttachments) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        if (!dispute.getMerchantId().equals(merchantId)) {
            return ApiResponse.error("无权回应该纠纷");
        }

        dispute.setMerchantResponse(response);
        if (StringUtils.hasText(responseAttachments)) {
            dispute.setEvidenceFiles(responseAttachments);
        }
        dispute.setMerchantResponseTime(LocalDateTime.now());
        dispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(dispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(id);
        process.setProcessType("merchant_response");
        process.setContent("商家回应纠纷：" + response);
        process.setOperatorId(merchantId);
        process.setOperatorType("merchant");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("商家回应纠纷成功，纠纷 ID: {}, 商家 ID: {}", id, merchantId);
        return ApiResponse.success("回应成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> confirmResult(Long id, Long userId, Integer satisfaction) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        if (!dispute.getUserId().equals(userId)) {
            return ApiResponse.error("无权确认该纠纷");
        }

        if (!"resolved".equals(dispute.getStatus())) {
            return ApiResponse.error("该纠纷尚未解决，无法确认");
        }

        dispute.setUserSatisfaction(satisfaction);
        dispute.setStatus("closed");
        dispute.setCloseTime(LocalDateTime.now());
        dispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(dispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(id);
        process.setProcessType("user_confirm");
        process.setContent("用户确认处理结果，满意度：" + satisfaction);
        process.setOperatorId(userId);
        process.setOperatorType("user");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("用户确认处理结果成功，纠纷 ID: {}, 满意度：{}", id, satisfaction);
        return ApiResponse.success("确认成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> closeDispute(Long id, Long operatorId, String closeReason) {
        ServiceDispute dispute = serviceDisputeMapper.selectById(id);
        if (dispute == null) {
            return ApiResponse.error("纠纷记录不存在");
        }

        dispute.setStatus("closed");
        dispute.setCloseReason(closeReason);
        dispute.setCloseTime(LocalDateTime.now());
        dispute.setUpdatedAt(LocalDateTime.now());
        serviceDisputeMapper.updateById(dispute);

        DisputeProcess process = new DisputeProcess();
        process.setDisputeId(id);
        process.setProcessType("close");
        process.setContent("关闭纠纷，原因：" + closeReason);
        process.setOperatorId(operatorId);
        process.setOperatorType("platform");
        process.setCreatedAt(LocalDateTime.now());

        disputeProcessMapper.insert(process);

        log.info("关闭纠纷成功，纠纷 ID: {}, 关闭原因：{}", id, closeReason);
        return ApiResponse.success("关闭成功");
    }

    @Override
    @Transactional
    public ApiResponse<String> batchAssignHandler(List<Long> ids, Long handlerId, String handlerName) {
        if (CollectionUtils.isEmpty(ids)) {
            return ApiResponse.error("纠纷 ID 列表不能为空");
        }

        for (Long id : ids) {
            ServiceDispute dispute = serviceDisputeMapper.selectById(id);
            if (dispute != null && "pending".equals(dispute.getStatus())) {
                dispute.setHandlerId(handlerId);
                dispute.setHandlerName(handlerName);
                dispute.setUpdatedAt(LocalDateTime.now());
                serviceDisputeMapper.updateById(dispute);

                DisputeProcess process = new DisputeProcess();
                process.setDisputeId(id);
                process.setProcessType("assign_handler");
                process.setContent("批量分配处理人：" + handlerName);
                process.setOperatorId(handlerId);
                process.setOperatorType("platform");
                process.setCreatedAt(LocalDateTime.now());

                disputeProcessMapper.insert(process);
            }
        }

        log.info("批量分配处理人成功，处理人 ID: {}, 纠纷数量：{}", handlerId, ids.size());
        return ApiResponse.success("批量分配成功");
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<List<ServiceDispute>> getMerchantDisputes(Long merchantId, Integer status) {
        if (merchantId == null) {
            return ApiResponse.error("商家 ID 不能为空");
        }

        LambdaQueryWrapper<ServiceDispute> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ServiceDispute::getMerchantId, merchantId);

        if (status != null) {
            wrapper.eq(ServiceDispute::getStatus, status);
        }

        wrapper.orderByDesc(ServiceDispute::getCreatedAt);

        List<ServiceDispute> disputes = serviceDisputeMapper.selectList(wrapper);
        return ApiResponse.success(disputes);
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<List<ServiceDispute>> getUserDisputes(Long userId, Integer status) {
        if (userId == null) {
            return ApiResponse.error("用户 ID 不能为空");
        }

        LambdaQueryWrapper<ServiceDispute> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ServiceDispute::getUserId, userId);

        if (status != null) {
            wrapper.eq(ServiceDispute::getStatus, status);
        }

        wrapper.orderByDesc(ServiceDispute::getCreatedAt);

        List<ServiceDispute> disputes = serviceDisputeMapper.selectList(wrapper);
        return ApiResponse.success(disputes);
    }
}
