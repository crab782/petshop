package com.petshop.service.exception.handler;

import com.petshop.constants.ExceptionConstants;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.exception.ExceptionLevel;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.entity.exception.ExceptionType;
import com.petshop.service.exception.ExceptionHandlerService;
import com.petshop.service.exception.ExceptionHandleResult;
import com.petshop.service.exception.CompensationResult;
import com.petshop.utils.ExceptionUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * 抽象异常处理器
 * 提供异常处理的通用实现，具体业务异常处理器继承此类
 */
@Slf4j
public abstract class BaseExceptionHandler implements ExceptionHandlerService {
    
    @Autowired
    protected com.petshop.service.ExceptionRecordService exceptionRecordService;
    
    @Autowired
    protected com.petshop.service.ExceptionProcessRecordService processRecordService;
    
    @Autowired
    protected com.petshop.service.ExceptionAuditLogService auditLogService;
    
    @Autowired
    protected com.petshop.service.ExceptionRuleService ruleService;
    
    /**
     * 获取处理器支持的异常类型
     */
    protected abstract ExceptionType[] getSupportedExceptionTypes();
    
    /**
     * 获取处理器描述
     */
    protected abstract String getHandlerDescription();
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ExceptionHandleResult handleException(ExceptionRecord exceptionRecord) {
        log.info("开始处理异常：{}, 类型：{}", 
                exceptionRecord.getExceptionNo(), 
                exceptionRecord.getExceptionType());
        
        try {
            // 1. 保存异常记录
            exceptionRecord.setOccurTime(LocalDateTime.now());
            exceptionRecord.setExceptionStatus(ExceptionConstants.ExceptionStatus.PENDING);
            exceptionRecordService.save(exceptionRecord);
            
            // 2. 查找匹配的处理规则
            com.petshop.entity.exception.ExceptionRule rule = 
                    findMatchingRule(exceptionRecord);
            
            // 3. 执行处理逻辑
            ExceptionHandleResult result;
            if (rule != null) {
                result = handleException(exceptionRecord, rule);
            } else {
                result = handleWithoutRule(exceptionRecord);
            }
            
            // 4. 记录审计日志
            recordAuditLog(exceptionRecord, "CREATE", "创建异常记录");
            
            // 5. 判断是否需要通知
            ExceptionLevel level = ExceptionLevel.valueOfCode(exceptionRecord.getExceptionLevel());
            boolean needAdminNotify = ExceptionUtils.needAdminNotification(level);
            
            if (needAdminNotify) {
                sendNotification(exceptionRecord, true, true);
                result.setNotifiedAdmin(true);
                result.setNotifiedUser(true);
            }
            
            log.info("异常处理完成：{}, 结果：{}", exceptionRecord.getExceptionNo(), result.getSuccess());
            
            return result;
            
        } catch (Exception e) {
            log.error("异常处理失败：{}", exceptionRecord.getExceptionNo(), e);
            return ExceptionHandleResult.failure("异常处理失败：" + e.getMessage());
        }
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ExceptionHandleResult handleException(ExceptionRecord exceptionRecord, 
                                                  com.petshop.entity.exception.ExceptionRule rule) {
        log.info("根据规则处理异常：{}, 规则：{}", 
                exceptionRecord.getExceptionNo(), 
                rule.getRuleName());
        
        try {
            // 更新异常记录的规则信息
            exceptionRecord.setRuleId(rule.getId());
            exceptionRecord.setRuleVersion(rule.getRuleVersion());
            
            // 设置预期解决时间
            Integer expectedResolveMinutes = rule.getExpectedResolveMinutes();
            if (expectedResolveMinutes != null) {
                exceptionRecord.setExpectedResolveTime(
                        LocalDateTime.now().plusMinutes(expectedResolveMinutes));
            }
            
            // 判断处理类型
            if (ExceptionConstants.RuleType.AUTO.equals(rule.getRuleType())) {
                // 自动处理
                return autoHandle(exceptionRecord, rule);
            } else if (ExceptionConstants.RuleType.MANUAL.equals(rule.getRuleType())) {
                // 人工处理
                return manualHandle(exceptionRecord, rule);
            } else {
                // 混合处理
                return mixedHandle(exceptionRecord, rule);
            }
            
        } catch (Exception e) {
            log.error("根据规则处理异常失败：{}", exceptionRecord.getExceptionNo(), e);
            return ExceptionHandleResult.failure("规则处理失败：" + e.getMessage());
        }
    }
    
    @Override
    public void handleExceptionAsync(ExceptionRecord exceptionRecord) {
        // 异步处理，由具体实现类决定如何使用线程池
        new Thread(() -> {
            try {
                handleException(exceptionRecord);
            } catch (Exception e) {
                log.error("异步处理异常失败：{}", exceptionRecord.getExceptionNo(), e);
            }
        }).start();
    }
    
    @Override
    public CompensationResult compensate(ExceptionRecord exceptionRecord,
                                          String compensationType,
                                          java.math.BigDecimal compensationAmount) {
        log.info("执行补偿：{}, 类型：{}, 金额：{}", 
                exceptionRecord.getExceptionNo(), 
                compensationType, 
                compensationAmount);
        
        try {
            // 由具体业务处理器实现补偿逻辑
            CompensationResult result = executeCompensation(
                    exceptionRecord, 
                    compensationType, 
                    compensationAmount
            );
            
            // 更新异常记录的补偿信息
            if (result.getSuccess()) {
                exceptionRecord.setCompensation(compensationType);
                exceptionRecord.setCompensationAmount(compensationAmount);
                exceptionRecordService.updateById(exceptionRecord);
                
                recordAuditLog(exceptionRecord, "COMPENSATE", 
                        "执行补偿：" + compensationType + ", 金额：" + compensationAmount);
            }
            
            return result;
            
        } catch (Exception e) {
            log.error("补偿执行失败：{}", exceptionRecord.getExceptionNo(), e);
            return CompensationResult.failure("补偿执行失败：" + e.getMessage());
        }
    }
    
    @Override
    public void sendNotification(ExceptionRecord exceptionRecord,
                                  boolean notifyUser,
                                  boolean notifyAdmin) {
        log.info("发送通知：{}, 用户：{}, 管理员：{}", 
                exceptionRecord.getExceptionNo(), 
                notifyUser, 
                notifyAdmin);
        
        try {
            LocalDateTime now = LocalDateTime.now();
            
            if (notifyUser && exceptionRecord.getUserId() != null) {
                // 通知用户（具体实现由子类完成）
                notifyUser(exceptionRecord);
                exceptionRecord.setNotified(true);
                exceptionRecord.setNotifyTime(now);
            }
            
            if (notifyAdmin) {
                // 通知管理员（具体实现由子类完成）
                notifyAdmin(exceptionRecord);
                exceptionRecord.setAdminNotified(true);
                exceptionRecord.setAdminNotifyTime(now);
            }
            
            exceptionRecordService.updateById(exceptionRecord);
            
        } catch (Exception e) {
            log.error("发送通知失败：{}", exceptionRecord.getExceptionNo(), e);
        }
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ExceptionRecord escalate(Long exceptionId, String reason) {
        log.info("升级异常：{}, 原因：{}", exceptionId, reason);
        
        try {
            ExceptionRecord record = exceptionRecordService.getById(exceptionId);
            if (record == null) {
                throw new RuntimeException("异常记录不存在");
            }
            
            // 升级等级
            Integer currentLevel = record.getExceptionLevel();
            Integer newLevel = Math.min(currentLevel + 1, ExceptionLevel.CRITICAL.getCode());
            record.setExceptionLevel(newLevel);
            
            // 增加升级次数
            Integer escalationCount = record.getEscalationCount() == null ? 0 : record.getEscalationCount();
            record.setEscalationCount(escalationCount + 1);
            record.setLastEscalationTime(LocalDateTime.now());
            
            // 更新状态
            record.setExceptionStatus(ExceptionConstants.ExceptionStatus.ESCALATED);
            
            // 判断是否超时
            if (ExceptionUtils.isOverdue(record.getOccurTime(), 60)) {
                record.setIsOverdue(true);
                record.setOverdueReason("处理超时，自动升级");
            }
            
            exceptionRecordService.updateById(record);
            
            // 记录处理过程
            recordProcess(record, "ESCALATE", "异常升级：" + reason, null, newLevel);
            
            // 记录审计日志
            recordAuditLog(record, "ESCALATE", "异常升级：" + reason);
            
            // 发送升级通知
            sendEscalationNotification(record, reason);
            
            return record;
            
        } catch (Exception e) {
            log.error("升级异常失败：{}", exceptionId, e);
            throw new RuntimeException("升级失败：" + e.getMessage());
        }
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ExceptionHandleResult resolve(Long exceptionId,
                                          String solution,
                                          Long handlerId,
                                          String handlerName) {
        log.info("解决异常：{}, 处理人：{}", exceptionId, handlerName);
        
        try {
            ExceptionRecord record = exceptionRecordService.getById(exceptionId);
            if (record == null) {
                return ExceptionHandleResult.failure("异常记录不存在");
            }
            
            // 更新异常记录
            record.setExceptionStatus(ExceptionConstants.ExceptionStatus.RESOLVED);
            record.setHandlerId(handlerId);
            record.setHandlerName(handlerName);
            record.setHandleRemark(solution);
            record.setHandleResult("RESOLVED");
            record.setHandleEndTime(LocalDateTime.now());
            record.setActualResolveTime(LocalDateTime.now());
            
            // 计算解决时长
            if (record.getOccurTime() != null) {
                Integer resolveMinutes = ExceptionUtils.calculateResponseTime(
                        record.getOccurTime(), 
                        record.getHandleEndTime()
                );
                record.setResolveTimeMinutes(resolveMinutes);
            }
            
            exceptionRecordService.updateById(record);
            
            // 记录处理过程
            recordProcess(record, "RESOLVE", "异常已解决：" + solution, handlerId, null);
            
            // 记录审计日志
            recordAuditLog(record, "RESOLVE", "异常已解决：" + solution);
            
            // 发送解决通知
            sendResolutionNotification(record, solution);
            
            return ExceptionHandleResult.success(
                    record.getId(),
                    record.getExceptionNo(),
                    "异常已解决"
            );
            
        } catch (Exception e) {
            log.error("解决异常失败：{}", exceptionId, e);
            return ExceptionHandleResult.failure("解决失败：" + e.getMessage());
        }
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void close(Long exceptionId, String remark, Long handlerId) {
        log.info("关闭异常：{}, 处理人：{}", exceptionId, handlerId);
        
        try {
            ExceptionRecord record = exceptionRecordService.getById(exceptionId);
            if (record == null) {
                throw new RuntimeException("异常记录不存在");
            }
            
            record.setExceptionStatus(ExceptionConstants.ExceptionStatus.CLOSED);
            record.setHandlerId(handlerId);
            record.setHandleRemark(remark);
            exceptionRecordService.updateById(record);
            
            // 记录处理过程
            recordProcess(record, "CLOSE", "异常已关闭：" + remark, handlerId, null);
            
            // 记录审计日志
            recordAuditLog(record, "CLOSE", "异常已关闭：" + remark);
            
        } catch (Exception e) {
            log.error("关闭异常失败：{}", exceptionId, e);
            throw new RuntimeException("关闭失败：" + e.getMessage());
        }
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void assign(Long exceptionId, Long handlerId, String handlerName, String remark) {
        log.info("分配异常：{}, 处理人：{}", exceptionId, handlerName);
        
        try {
            ExceptionRecord record = exceptionRecordService.getById(exceptionId);
            if (record == null) {
                throw new RuntimeException("异常记录不存在");
            }
            
            record.setHandlerId(handlerId);
            record.setHandlerName(handlerName);
            record.setExceptionStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
            record.setHandleStartTime(LocalDateTime.now());
            exceptionRecordService.updateById(record);
            
            // 记录处理过程
            recordProcess(record, "ASSIGN", "分配给 " + handlerName + ": " + remark, handlerId, null);
            
            // 记录审计日志
            recordAuditLog(record, "ASSIGN", "分配给 " + handlerName);
            
            // 发送分配通知
            sendAssignmentNotification(record, handlerId, handlerName);
            
        } catch (Exception e) {
            log.error("分配异常失败：{}", exceptionId, e);
            throw new RuntimeException("分配失败：" + e.getMessage());
        }
    }
    
    @Override
    public Map<String, Object> getProcessProgress(Long exceptionId) {
        Map<String, Object> progress = new HashMap<>();
        
        ExceptionRecord record = exceptionRecordService.getById(exceptionId);
        if (record == null) {
            progress.put("success", false);
            progress.put("message", "异常记录不存在");
            return progress;
        }
        
        progress.put("success", true);
        progress.put("exceptionNo", record.getExceptionNo());
        progress.put("status", record.getExceptionStatus());
        progress.put("level", record.getExceptionLevel());
        progress.put("handler", record.getHandlerName());
        progress.put("occurTime", record.getOccurTime());
        progress.put("handleStartTime", record.getHandleStartTime());
        progress.put("handleEndTime", record.getHandleEndTime());
        progress.put("expectedResolveTime", record.getExpectedResolveTime());
        progress.put("actualResolveTime", record.getActualResolveTime());
        progress.put("resolveTimeMinutes", record.getResolveTimeMinutes());
        progress.put("isOverdue", record.getIsOverdue());
        progress.put("escalationCount", record.getEscalationCount());
        
        return progress;
    }
    
    /**
     * 查找匹配的处理规则
     */
    protected com.petshop.entity.exception.ExceptionRule findMatchingRule(ExceptionRecord exceptionRecord) {
        return ruleService.findMatchingRule(
                exceptionRecord.getExceptionType(),
                exceptionRecord.getBusinessType()
        );
    }
    
    /**
     * 无规则时的默认处理
     */
    protected ExceptionHandleResult handleWithoutRule(ExceptionRecord exceptionRecord) {
        log.info("无匹配规则，使用默认处理：{}", exceptionRecord.getExceptionNo());
        
        // 默认处理：记录日志，通知管理员
        ExceptionLevel level = ExceptionLevel.valueOfCode(exceptionRecord.getExceptionLevel());
        boolean needAdminNotify = ExceptionUtils.needAdminNotification(level);
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                exceptionRecord.getId(),
                exceptionRecord.getExceptionNo(),
                "异常已记录，等待处理"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PENDING);
        result.setLevel(exceptionRecord.getExceptionLevel());
        
        if (needAdminNotify) {
            result.setNextStep("已通知管理员，等待人工处理");
        } else {
            result.setNextStep("系统自动监控中");
        }
        
        return result;
    }
    
    /**
     * 自动处理（由子类实现具体逻辑）
     */
    protected abstract ExceptionHandleResult autoHandle(ExceptionRecord exceptionRecord,
                                                         com.petshop.entity.exception.ExceptionRule rule);
    
    /**
     * 人工处理（由子类实现具体逻辑）
     */
    protected abstract ExceptionHandleResult manualHandle(ExceptionRecord exceptionRecord,
                                                           com.petshop.entity.exception.ExceptionRule rule);
    
    /**
     * 混合处理（由子类实现具体逻辑）
     */
    protected abstract ExceptionHandleResult mixedHandle(ExceptionRecord exceptionRecord,
                                                          com.petshop.entity.exception.ExceptionRule rule);
    
    /**
     * 执行补偿（由子类实现具体逻辑）
     */
    protected abstract CompensationResult executeCompensation(ExceptionRecord exceptionRecord,
                                                               String compensationType,
                                                               java.math.BigDecimal compensationAmount);
    
    /**
     * 通知用户（由子类实现具体逻辑）
     */
    protected abstract void notifyUser(ExceptionRecord exceptionRecord);
    
    /**
     * 通知管理员（由子类实现具体逻辑）
     */
    protected abstract void notifyAdmin(ExceptionRecord exceptionRecord);
    
    /**
     * 发送升级通知（由子类实现具体逻辑）
     */
    protected abstract void sendEscalationNotification(ExceptionRecord record, String reason);
    
    /**
     * 发送解决通知（由子类实现具体逻辑）
     */
    protected abstract void sendResolutionNotification(ExceptionRecord record, String solution);
    
    /**
     * 发送分配通知（由子类实现具体逻辑）
     */
    protected abstract void sendAssignmentNotification(ExceptionRecord record, 
                                                        Long handlerId, 
                                                        String handlerName);
    
    /**
     * 记录处理过程
     */
    protected void recordProcess(ExceptionRecord record, 
                                  String operationType, 
                                  String remark,
                                  Long operatorId,
                                  Integer afterLevel) {
        com.petshop.entity.exception.ExceptionProcessRecord processRecord = 
                new com.petshop.entity.exception.ExceptionProcessRecord();
        processRecord.setExceptionId(record.getId());
        processRecord.setOperationType(operationType);
        processRecord.setOperationRemark(remark);
        processRecord.setOperatorId(operatorId);
        processRecord.setAfterLevel(afterLevel);
        processRecord.setOperationTime(LocalDateTime.now());
        processRecordService.save(processRecord);
    }
    
    /**
     * 记录审计日志
     */
    protected void recordAuditLog(ExceptionRecord record, 
                                   String operation, 
                                   String remark) {
        com.petshop.entity.exception.ExceptionAuditLog auditLog = 
                new com.petshop.entity.exception.ExceptionAuditLog();
        auditLog.setExceptionId(record.getId());
        auditLog.setExceptionNo(record.getExceptionNo());
        auditLog.setAuditOperation(operation);
        auditLog.setOperationRemark(remark);
        auditLog.setOperationTime(LocalDateTime.now());
        auditLog.setOperationResult("SUCCESS");
        auditLog.setRiskLevel("LOW");
        auditLog.setDeleted(0);
        auditLogService.save(auditLog);
    }
    
    /**
     * 判断处理器是否支持该异常类型
     */
    protected boolean supports(ExceptionType exceptionType) {
        if (exceptionType == null) {
            return false;
        }
        
        for (ExceptionType supported : getSupportedExceptionTypes()) {
            if (supported == exceptionType) {
                return true;
            }
        }
        
        return false;
    }
}
