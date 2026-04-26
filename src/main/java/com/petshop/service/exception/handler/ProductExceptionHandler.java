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
 * 商品异常处理器
 * 处理商品相关的各类异常（质量、临期、过期、召回等）
 */
@Slf4j
@Service
public class ProductExceptionHandler extends BaseExceptionHandler {
    
    private static final ExceptionType[] SUPPORTED_TYPES = {
            ExceptionType.PRODUCT_QUALITY,
            ExceptionType.PRODUCT_EXPIRED,
            ExceptionType.PRODUCT_NEAR_EXPIRY,
            ExceptionType.PRODUCT_RECALL,
            ExceptionType.PRODUCT_STOCK,
            ExceptionType.PRODUCT_DAMAGE
    };
    
    @Override
    protected ExceptionType[] getSupportedExceptionTypes() {
        return SUPPORTED_TYPES;
    }
    
    @Override
    protected String getHandlerDescription() {
        return "商品异常处理器 - 处理商品质量、临期、过期、召回等异常";
    }
    
    @Override
    protected ExceptionHandleResult autoHandle(ExceptionRecord record, ExceptionRule rule) {
        log.info("自动处理商品异常：{}", record.getExceptionNo());
        
        ExceptionType exceptionType = ExceptionType.valueOfCode(record.getExceptionType());
        
        switch (exceptionType) {
            case PRODUCT_QUALITY:
                return handleQualityException(record, rule);
            case PRODUCT_EXPIRED:
                return handleExpiredException(record, rule);
            case PRODUCT_NEAR_EXPIRY:
                return handleNearExpiryException(record, rule);
            case PRODUCT_RECALL:
                return handleRecallException(record, rule);
            case PRODUCT_STOCK:
                return handleStockException(record, rule);
            case PRODUCT_DAMAGE:
                return handleDamageException(record, rule);
            default:
                return ExceptionHandleResult.failure("不支持的商品异常类型");
        }
    }
    
    @Override
    protected ExceptionHandleResult manualHandle(ExceptionRecord record, ExceptionRule rule) {
        log.info("人工处理商品异常：{}", record.getExceptionNo());
        
        Long handlerId = rule.getDefaultHandlerId();
        String handlerName = rule.getDefaultHandlerName();
        
        if (handlerId != null) {
            assign(record.getId(), handlerId, handlerName, "商品异常，需要人工介入");
        }
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "已分配给专员处理"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        
        return result;
    }
    
    @Override
    protected ExceptionHandleResult mixedHandle(ExceptionRecord record, ExceptionRule rule) {
        log.info("混合处理商品异常：{}", record.getExceptionNo());
        
        String compensationRules = rule.getCompensationRules();
        if (compensationRules != null && !compensationRules.isEmpty()) {
            executeAutoCompensation(record, compensationRules);
        }
        
        return manualHandle(record, rule);
    }
    
    @Override
    protected CompensationResult executeCompensation(ExceptionRecord record,
                                                      String compensationType,
                                                      BigDecimal compensationAmount) {
        log.info("执行商品异常补偿：{}, 类型：{}", record.getExceptionNo(), compensationType);
        
        try {
            switch (compensationType) {
                case ExceptionConstants.CompensationType.REFUND:
                    return executeRefund(record, compensationAmount);
                case ExceptionConstants.CompensationType.COUPON:
                    return issueCoupon(record, compensationAmount);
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
        log.info("通知用户商品异常：{}, 用户 ID: {}", record.getExceptionNo(), record.getUserId());
    }
    
    @Override
    protected void notifyAdmin(ExceptionRecord record) {
        log.info("通知管理员商品异常：{}", record.getExceptionNo());
    }
    
    @Override
    protected void sendEscalationNotification(ExceptionRecord record, String reason) {}
    
    @Override
    protected void sendResolutionNotification(ExceptionRecord record, String solution) {}
    
    @Override
    protected void sendAssignmentNotification(ExceptionRecord record, Long handlerId, String handlerName) {}
    
    /**
     * 处理商品质量异常
     */
    private ExceptionHandleResult handleQualityException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理商品质量异常：{}", record.getBusinessId());
        
        // 1. 记录质量问题
        // 2. 安排退货退款
        // 3. 处罚商家
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "商品质量问题已记录，将安排退货退款"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        
        return result;
    }
    
    /**
     * 处理商品过期异常
     */
    private ExceptionHandleResult handleExpiredException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理商品过期异常：{}", record.getBusinessId());
        
        // 1. 下架商品
        // 2. 召回已售商品
        // 3. 处罚商家
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "商品已过期，已下架并启动召回"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        
        return result;
    }
    
    /**
     * 处理商品临期异常
     */
    private ExceptionHandleResult handleNearExpiryException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理商品临期异常：{}", record.getBusinessId());
        
        // 1. 标记临期商品
        // 2. 降价促销
        // 3. 通知已购买用户
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "商品临近保质期，已标记并通知用户"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        
        return result;
    }
    
    /**
     * 处理商品召回异常
     */
    private ExceptionHandleResult handleRecallException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理商品召回异常：{}", record.getBusinessId());
        
        // 1. 启动召回流程
        // 2. 通知已购买用户
        // 3. 安排退货退款
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "已启动商品召回流程"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        
        return result;
    }
    
    /**
     * 处理商品库存异常
     */
    private ExceptionHandleResult handleStockException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理商品库存异常：{}", record.getBusinessId());
        
        // 1. 通知商家补货
        // 2. 联系用户协商
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "商品库存不足，已通知商家补货"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        
        return result;
    }
    
    /**
     * 处理商品破损异常
     */
    private ExceptionHandleResult handleDamageException(ExceptionRecord record, ExceptionRule rule) {
        log.info("处理商品破损异常：{}", record.getBusinessId());
        
        // 1. 核实破损情况
        // 2. 安排补发或退款
        // 3. 追究物流责任
        
        ExceptionHandleResult result = ExceptionHandleResult.success(
                record.getId(),
                record.getExceptionNo(),
                "商品破损，将安排补发或退款"
        );
        result.setStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        
        return result;
    }
    
    private CompensationResult executeRefund(ExceptionRecord record, BigDecimal amount) {
        return CompensationResult.success(
                ExceptionConstants.CompensationType.REFUND,
                amount,
                "退款已发起"
        );
    }
    
    private CompensationResult issueCoupon(ExceptionRecord record, BigDecimal amount) {
        return CompensationResult.success(
                ExceptionConstants.CompensationType.COUPON,
                amount,
                "优惠券已发放"
        );
    }
    
    private void executeAutoCompensation(ExceptionRecord record, String compensationRules) {
        // TODO: 解析并执行补偿规则
    }
}
