package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.exception.ExceptionRecord;

import java.util.List;
import java.util.Map;

/**
 * 异常记录服务接口
 */
public interface ExceptionRecordService extends IService<ExceptionRecord> {
    
    /**
     * 创建异常记录
     */
    ExceptionRecord createException(ExceptionRecord record);
    
    /**
     * 更新异常状态
     */
    boolean updateStatus(Long exceptionId, String status);
    
    /**
     * 分配异常
     */
    boolean assignException(Long exceptionId, Long handlerId, String handlerName, String remark);
    
    /**
     * 解决异常
     */
    boolean resolveException(Long exceptionId, String solution, Long handlerId, String handlerName);
    
    /**
     * 关闭异常
     */
    boolean closeException(Long exceptionId, String remark, Long handlerId);
    
    /**
     * 升级异常
     */
    boolean escalateException(Long exceptionId, String reason);
    
    /**
     * 查询待处理的异常
     */
    List<ExceptionRecord> getPendingExceptions(String businessType, Integer limit);
    
    /**
     * 查询即将超时的异常
     */
    List<ExceptionRecord> getNearTimeoutExceptions(Integer minutes);
    
    /**
     * 查询超时的异常
     */
    List<ExceptionRecord> getOverdueExceptions();
    
    /**
     * 统计异常数据
     */
    Map<String, Object> getExceptionStatistics(Integer exceptionType,
                                                String status,
                                                java.time.LocalDateTime startTime,
                                                java.time.LocalDateTime endTime);
    
    /**
     * 按等级统计
     */
    List<Map<String, Object>> countByLevel(java.time.LocalDateTime startTime,
                                            java.time.LocalDateTime endTime);
    
    /**
     * 按类型统计
     */
    List<Map<String, Object>> countByType(java.time.LocalDateTime startTime,
                                           java.time.LocalDateTime endTime);
    
    /**
     * 查询用户的异常记录
     */
    List<ExceptionRecord> getUserExceptions(Long userId, Integer limit);
    
    /**
     * 查询商家的异常记录
     */
    List<ExceptionRecord> getMerchantExceptions(Long merchantId, Integer limit);
    
    /**
     * 导出异常记录
     */
    byte[] exportExceptions(List<Long> exceptionIds, String format);
}
