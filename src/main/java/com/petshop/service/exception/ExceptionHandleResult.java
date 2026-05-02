package com.petshop.service.exception;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 异常处理结果
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExceptionHandleResult {
    
    /**
     * 是否处理成功
     */
    private Boolean success;
    
    /**
     * 处理消息
     */
    private String message;
    
    /**
     * 异常记录 ID
     */
    private Long exceptionId;
    
    /**
     * 异常编号
     */
    private String exceptionNo;
    
    /**
     * 处理后的状态
     */
    private String status;
    
    /**
     * 处理后的等级
     */
    private Integer level;
    
    /**
     * 是否已通知用户
     */
    private Boolean notifiedUser;
    
    /**
     * 是否已通知管理员
     */
    private Boolean notifiedAdmin;
    
    /**
     * 补偿结果
     */
    private CompensationResult compensationResult;
    
    /**
     * 处理时间
     */
    private LocalDateTime handleTime;
    
    /**
     * 预计解决时间
     */
    private LocalDateTime expectedResolveTime;
    
    /**
     * 处理人 ID
     */
    private Long handlerId;
    
    /**
     * 处理人姓名
     */
    private String handlerName;
    
    /**
     * 下一步操作建议
     */
    private String nextStep;
    
    /**
     * 扩展信息
     */
    private Object extraInfo;
    
    /**
     * 创建成功结果
     */
    public static ExceptionHandleResult success(Long exceptionId, String exceptionNo, String message) {
        ExceptionHandleResult result = new ExceptionHandleResult();
        result.setSuccess(true);
        result.setMessage(message);
        result.setExceptionId(exceptionId);
        result.setExceptionNo(exceptionNo);
        result.setHandleTime(LocalDateTime.now());
        return result;
    }
    
    /**
     * 创建失败结果
     */
    public static ExceptionHandleResult failure(String message) {
        ExceptionHandleResult result = new ExceptionHandleResult();
        result.setSuccess(false);
        result.setMessage(message);
        result.setHandleTime(LocalDateTime.now());
        return result;
    }

    public boolean isSuccess() {
        return this.success != null && this.success;
    }
}
