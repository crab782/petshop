package com.petshop.service.impl.exception;

import com.petshop.entity.exception.ExceptionProcessRecord;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.entity.exception.ExceptionRule;
import com.petshop.service.ExceptionProcessRecordService;
import com.petshop.service.ExceptionRecordService;
import com.petshop.service.exception.CompensationResult;
import com.petshop.service.exception.ExceptionHandleResult;
import com.petshop.service.exception.ExceptionHandlerService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class ExceptionHandlerServiceImpl implements ExceptionHandlerService {

    @Autowired
    private ExceptionRecordService exceptionRecordService;

    @Autowired
    private ExceptionProcessRecordService exceptionProcessRecordService;

    public ExceptionHandlerServiceImpl() {
        // default
    }

    @Override
    public ExceptionHandleResult handleException(ExceptionRecord exceptionRecord) {
        if (exceptionRecord == null) {
            return ExceptionHandleResult.failure("异常记录不能为空");
        }
        try {
            ExceptionRecord created = exceptionRecordService.createException(exceptionRecord);
            ExceptionHandleResult result = ExceptionHandleResult.success(created.getId(),
                    created.getExceptionNo(), "异常已记录");
            result.setStatus(created.getExceptionStatus());
            result.setLevel(created.getExceptionLevel());
            result.setExpectedResolveTime(created.getExpectedResolveTime());
            return result;
        } catch (Exception e) {
            log.error("处理异常失败", e);
            return ExceptionHandleResult.failure("处理异常失败：" + e.getMessage());
        }
    }

    @Override
    public ExceptionHandleResult handleException(ExceptionRecord exceptionRecord, ExceptionRule rule) {
        if (exceptionRecord != null && rule != null) {
            exceptionRecord.setRuleId(rule.getId());
            exceptionRecord.setRuleVersion(rule.getRuleVersion());
        }
        return handleException(exceptionRecord);
    }

    @Override
    public void handleExceptionAsync(ExceptionRecord exceptionRecord) {
        try {
            handleException(exceptionRecord);
        } catch (Exception e) {
            log.error("异步处理异常失败", e);
        }
    }

    @Override
    public CompensationResult compensate(ExceptionRecord exceptionRecord, String compensationType, BigDecimal compensationAmount) {
        if (exceptionRecord == null || exceptionRecord.getId() == null) {
            return CompensationResult.failure("异常记录不存在");
        }
        ExceptionRecord existing = exceptionRecordService.getById(exceptionRecord.getId());
        if (existing == null) {
            return CompensationResult.failure("异常记录不存在");
        }
        existing.setCompensation(compensationType);
        existing.setCompensationAmount(compensationAmount);
        exceptionRecordService.updateById(existing);
        return CompensationResult.success(compensationType, compensationAmount, "补偿信息已记录");
    }

    @Override
    public void sendNotification(ExceptionRecord exceptionRecord, boolean notifyUser, boolean notifyAdmin) {
        if (exceptionRecord == null || exceptionRecord.getId() == null) {
            return;
        }
        log.info("异常通知：exceptionId={}, notifyUser={}, notifyAdmin={}",
                exceptionRecord.getId(), notifyUser, notifyAdmin);
    }

    @Override
    public ExceptionRecord escalate(Long exceptionId, String reason) {
        boolean success = exceptionRecordService.escalateException(exceptionId, reason);
        return success ? exceptionRecordService.getById(exceptionId) : null;
    }

    @Override
    public ExceptionHandleResult resolve(Long exceptionId, String solution, Long handlerId, String handlerName) {
        ExceptionRecord existing = exceptionRecordService.getById(exceptionId);
        if (existing == null) {
            return ExceptionHandleResult.failure("异常记录不存在");
        }
        boolean success = exceptionRecordService.resolveException(exceptionId, solution, handlerId, handlerName);
        if (!success) {
            return ExceptionHandleResult.failure("解决异常失败");
        }
        ExceptionRecord updated = exceptionRecordService.getById(exceptionId);
        ExceptionHandleResult result = ExceptionHandleResult.success(exceptionId,
                updated != null ? updated.getExceptionNo() : existing.getExceptionNo(), "异常已解决");
        if (updated != null) {
            result.setStatus(updated.getExceptionStatus());
            result.setLevel(updated.getExceptionLevel());
        }
        result.setHandlerId(handlerId);
        result.setHandlerName(handlerName);
        return result;
    }

    @Override
    public void close(Long exceptionId, String remark, Long handlerId) {
        exceptionRecordService.closeException(exceptionId, remark, handlerId);
    }

    @Override
    public void assign(Long exceptionId, Long handlerId, String handlerName, String remark) {
        exceptionRecordService.assignException(exceptionId, handlerId, handlerName, remark);
    }

    @Override
    public Map<String, Object> getProcessProgress(Long exceptionId) {
        Map<String, Object> progress = new LinkedHashMap<>();
        ExceptionRecord record = exceptionRecordService.getById(exceptionId);
        if (record == null) {
            progress.put("exists", false);
            progress.put("history", List.of());
            return progress;
        }
        List<ExceptionProcessRecord> history = exceptionProcessRecordService.getProcessHistory(exceptionId);
        progress.put("exists", true);
        progress.put("exceptionId", record.getId());
        progress.put("exceptionNo", record.getExceptionNo());
        progress.put("status", record.getExceptionStatus());
        progress.put("handlerId", record.getHandlerId());
        progress.put("handlerName", record.getHandlerName());
        progress.put("expectedResolveTime", record.getExpectedResolveTime());
        progress.put("handleStartTime", record.getHandleStartTime());
        progress.put("handleEndTime", record.getHandleEndTime());
        progress.put("history", history);
        progress.put("historyCount", history.size());
        progress.put("percent", progressPercent(record.getExceptionStatus()));
        return progress;
    }

    private int progressPercent(String status) {
        if (!StringUtils.hasText(status)) {
            return 0;
        }
        return switch (status) {
            case "PENDING" -> 10;
            case "PROCESSING" -> 50;
            case "RESOLVED" -> 80;
            case "CLOSED" -> 100;
            case "ESCALATED" -> 60;
            default -> 0;
        };
    }
}
