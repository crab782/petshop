package com.petshop.service.exception.handler;

import com.petshop.constants.ExceptionConstants;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.entity.exception.ExceptionRule;
import com.petshop.entity.exception.ExceptionType;
import com.petshop.service.exception.CompensationResult;
import com.petshop.service.exception.ExceptionHandleResult;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

/**
 * 服务异常处理器
 * 处理服务相关的各类异常（服务质量、人员请假、排期冲突等）
 */
@Slf4j
@Service
public class ServiceExceptionHandler extends BaseExceptionHandler {
    
    private static final ExceptionType[] SUPPORTED_TYPES = {
            ExceptionType.SERVICE_QUALITY,
            ExceptionType.SERVICE_STAFF_LEAVE,
            ExceptionType.SERVICE_SCHEDULE,
            ExceptionType.SERVICE_NO_SHOW,
            ExceptionType.SERVICE_COMPLETION
    };
    
    @Override
    protected ExceptionType[] getSupportedExceptionTypes() {
        return SUPPORTED_TYPES;
    }
    
    @Override
    protected String getHandlerDescription() {
        return "服务异常处理器 - 处理服务质量、人员请假、排期冲突等异常";
    }
    
    @Override
    protected ExceptionHandleResult autoHandle(ExceptionRecord record, ExceptionRule rule) {
        log.info("自动处理服务异常：{}", record.getExceptionNo());
        
        ExceptionType exceptionType = ExceptionType.valueOfCode(record.getExceptionType());
        
        switch (exceptionType) {
            case SERVICE_QUALITY:
                return handleServiceQualityException(record, rule);
            case SERVICE_STAFF_LEAVE:
                return handleStaffLeaveException(record, rule);
            case SERVICE_SCHEDULE:
                return handleScheduleException(record, rule);
            case SERVICE_NO_SHOW:
                return handleNoShowException(record, rule);
            case SERVICE_COMPLETION:
                return handleCompletionException(record, rule);
            default:
                return ExceptionHandleResult.failure("不支持的服务异常类型");
        }
    }
    
    @Override
    protected ExceptionHandleResult manualHandle(ExceptionRecord record, ExceptionRule rule) {
        log.info("人工处理服务异常：{}", record.getExceptionNo());
        
        Long handlerId = rule.getDefaultHandlerId();
        String handlerName = rule.getDefaultHandlerName();
        
        if (handlerId != null) {
            assign(record.getId(), handlerId, handlerName, "服务异常，需要人工介入");
        }
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "已分配给客服专员处理"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        result.setNextStep("客服将在 30 分钟内联系用户");
        
        return result;
    }
    
    @Override
    protected ExceptionHandleResult mixedHandle(ExceptionRecord record, ExceptionRule rule) {
        log.info("混合处理服务异常：{}", record.getExceptionNo());
        
        // 先执行自动补偿
        String compensationRules = rule.getCompensationRules();
        if (compensationRules != null && !compensationRules.isEmpty()) {
            executeAutoCompensation(record, compensationRules);
        }
        
        // 然后分配人工处理
        return manualHandle(record, rule);
    }
    
    @Override
    protected CompensationResult executeCompensation(ExceptionRecord record,
                                                      String compensationType,
                                                      BigDecimal compensationAmount) {
        log.info("执行服务异常补偿：{}, 类型：{}", record.getExceptionNo(), compensationType);
        
        try {
            switch (compensationType) {
                case ExceptionConstants.CompensationType.REFUND:
                    return executeRefund(record, compensationAmount);
                case ExceptionConstants.CompensationType.COUPON:
                    return issueCoupon(record, compensationAmount);
                case ExceptionConstants.CompensationType.POINTS:
                    return compensatePoints(record, compensationAmount.intValue());
                default:
                    return CompensationResult.failure("不支持的补偿类型");
            }
        } catch (Exception e) {
            log.error("补偿执行失败：{}", record.getExceptionNo(), e);
            return CompensationResult.failure("补偿失败：" + e.getMessage());
        }
    }
    
    @Override
    protected void notifyUser(ExceptionRecord record) {
        log.info("通知用户服务异常：{}, 用户 ID: {}", record.getExceptionNo(), record.getUserId());
        // TODO: 发送通知
    }
    
    @Override
    protected void notifyAdmin(ExceptionRecord record) {
        log.info("通知管理员服务异常：{}", record.getExceptionNo());
        // TODO: 发送通知
    }
    
    @Override
    protected void sendEscalationNotification(ExceptionRecord record, String reason) {
        // TODO: 实现
    }
    
    @Override
    protected void sendResolutionNotification(ExceptionRecord record, String solution) {
        // TODO: 实现
    }
    
    @Override
    protected void sendAssignmentNotification(ExceptionRecord record, Long handlerId, String handlerName) {
        // TODO: 实现
    }
    
    /**
     * 处理服务质量异常
     */
    private ExceptionHandleResult handleServiceQualityException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理服务质量异常：{}", record.getBusinessId());
        
        // 1. 记录质量问题
        // 2. 安排退款或重新服务
        // 3. 对商家进行处罚
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "服务质量问题已记录，将安排退款并重新提供服务"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        result.setNextStep("客服将联系用户确认处理方案");
        
        return result;
    }
    
    /**
     * 处理人员请假异常
     */
    private ExceptionHandleResult handleStaffLeaveException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理人员请假异常：{}", record.getBusinessId());
        
        // 1. 查找可替换的服务人员
        // 2. 重新安排服务时间
        // 3. 通知用户并致歉
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "服务人员临时请假，正在为您安排其他技师"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        result.setNextStep("正在匹配可替换的技师");
        
        return result;
    }
    
    /**
     * 处理排期冲突异常
     */
    private ExceptionHandleResult handleScheduleException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理排期冲突异常：{}", record.getBusinessId());
        
        // 1. 检查可预约时间
        // 2. 提供备选时间
        // 3. 补偿优惠券
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "预约时间冲突，已为您准备备选时间"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        result.setNextStep("请选择合适的备选时间");
        
        return result;
    }
    
    /**
     * 处理服务未履约异常
     */
    private ExceptionHandleResult handleNoShowException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理服务未履约异常：{}", record.getBusinessId());
        
        // 1. 核实未履约情况
        // 2. 全额退款
        // 3. 处罚商家
        // 4. 补偿用户
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "服务未履约，将全额退款并补偿优惠券"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        result.setNextStep("退款将在 1-3 个工作日到账");
        
        return result;
    }
    
    /**
     * 处理服务完成异常
     */
    private ExceptionHandleResult handleCompletionException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理服务完成异常：{}", record.getBusinessId());
        
        // 1. 核实服务完成情况
        // 2. 确认服务费用
        // 3. 处理争议
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "服务完成确认异常，已安排核实"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        result.setNextStep("客服将联系双方核实情况");
        
        return result;
    }
    
    /**
     * 执行退款
     */
    private CompensationResult executeRefund(ExceptionRecord record, BigDecimal amount) {
        // TODO: 调用退款接口
        return CompensationResult.success(
                ExceptionConstants.CompensationType.REFUND,
                amount,
                "退款已发起"
        );
    }
    
    /**
     * 发放优惠券
     */
    private CompensationResult issueCoupon(ExceptionRecord record, BigDecimal amount) {
        // TODO: 调用优惠券接口
        return CompensationResult.success(
                ExceptionConstants.CompensationType.COUPON,
                amount,
                "优惠券已发放"
        );
    }
    
    /**
     * 补偿积分
     */
    private CompensationResult compensatePoints(ExceptionRecord record, Integer points) {
        // TODO: 调用积分接口
        return CompensationResult.success(
                ExceptionConstants.CompensationType.POINTS,
                null,
                "已补偿 " + points + " 积分"
        );
    }
    
    /**
     * 执行自动补偿
     */
    private void executeAutoCompensation(ExceptionRecord record, String compensationRules) {
        // TODO: 解析并执行补偿规则
    }
}
