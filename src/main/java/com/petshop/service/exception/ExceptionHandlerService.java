package com.petshop.service.exception;

import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.entity.exception.ExceptionRule;

import java.util.Map;

/**
 * 异常处理器接口
 * 定义异常处理的标准接口
 */
public interface ExceptionHandlerService {
    
    /**
     * 处理异常
     *
     * @param exceptionRecord 异常记录
     * @return 处理结果
     */
    ExceptionHandleResult handleException(ExceptionRecord exceptionRecord);
    
    /**
     * 根据规则处理异常
     *
     * @param exceptionRecord 异常记录
     * @param rule 处理规则
     * @return 处理结果
     */
    ExceptionHandleResult handleException(ExceptionRecord exceptionRecord, ExceptionRule rule);
    
    /**
     * 异步处理异常
     *
     * @param exceptionRecord 异常记录
     */
    void handleExceptionAsync(ExceptionRecord exceptionRecord);
    
    /**
     * 执行补偿操作
     *
     * @param exceptionRecord 异常记录
     * @param compensationType 补偿类型
     * @param compensationAmount 补偿金额
     * @return 补偿结果
     */
    CompensationResult compensate(ExceptionRecord exceptionRecord, 
                                   String compensationType, 
                                   java.math.BigDecimal compensationAmount);
    
    /**
     * 发送通知
     *
     * @param exceptionRecord 异常记录
     * @param notifyUser 是否通知用户
     * @param notifyAdmin 是否通知管理员
     */
    void sendNotification(ExceptionRecord exceptionRecord, 
                          boolean notifyUser, 
                          boolean notifyAdmin);
    
    /**
     * 升级异常
     *
     * @param exceptionId 异常 ID
     * @param reason 升级原因
     * @return 升级后的异常记录
     */
    ExceptionRecord escalate(Long exceptionId, String reason);
    
    /**
     * 解决异常
     *
     * @param exceptionId 异常 ID
     * @param solution 解决方案
     * @param handlerId 处理人 ID
     * @param handlerName 处理人姓名
     * @return 处理结果
     */
    ExceptionHandleResult resolve(Long exceptionId, 
                                   String solution, 
                                   Long handlerId, 
                                   String handlerName);
    
    /**
     * 关闭异常
     *
     * @param exceptionId 异常 ID
     * @param remark 关闭说明
     * @param handlerId 处理人 ID
     */
    void close(Long exceptionId, String remark, Long handlerId);
    
    /**
     * 分配异常
     *
     * @param exceptionId 异常 ID
     * @param handlerId 处理人 ID
     * @param handlerName 处理人姓名
     * @param remark 分配说明
     */
    void assign(Long exceptionId, Long handlerId, String handlerName, String remark);
    
    /**
     * 获取异常处理进度
     *
     * @param exceptionId 异常 ID
     * @return 处理进度信息
     */
    Map<String, Object> getProcessProgress(Long exceptionId);
}
