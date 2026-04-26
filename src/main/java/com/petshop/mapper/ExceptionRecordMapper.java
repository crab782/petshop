package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.exception.ExceptionRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 异常记录 Mapper 接口
 */
@Mapper
public interface ExceptionRecordMapper extends BaseMapper<ExceptionRecord> {
    
    /**
     * 查询待处理的异常记录
     */
    List<ExceptionRecord> selectPendingExceptions(@Param("businessType") String businessType);
    
    /**
     * 查询即将超时的异常记录
     */
    List<ExceptionRecord> selectNearTimeoutExceptions(@Param("minutes") Integer minutes);
    
    /**
     * 查询已超时的异常记录
     */
    List<ExceptionRecord> selectOverdueExceptions();
    
    /**
     * 统计异常数量
     */
    Integer countExceptions(@Param("exceptionType") Integer exceptionType,
                            @Param("status") String status,
                            @Param("startTime") LocalDateTime startTime,
                            @Param("endTime") LocalDateTime endTime);
    
    /**
     * 按等级统计异常数量
     */
    List<java.util.Map<String, Object>> countByLevel(@Param("startTime") LocalDateTime startTime,
                                                      @Param("endTime") LocalDateTime endTime);
    
    /**
     * 按类型统计异常数量
     */
    List<java.util.Map<String, Object>> countByType(@Param("startTime") LocalDateTime startTime,
                                                     @Param("endTime") LocalDateTime endTime);
    
    /**
     * 按业务类型统计异常数量
     */
    List<java.util.Map<String, Object>> countByBusinessType(@Param("startTime") LocalDateTime startTime,
                                                             @Param("endTime") LocalDateTime endTime);
    
    /**
     * 查询用户的异常记录
     */
    List<ExceptionRecord> selectByUserId(@Param("userId") Long userId,
                                          @Param("limit") Integer limit);
    
    /**
     * 查询商家的异常记录
     */
    List<ExceptionRecord> selectByMerchantId(@Param("merchantId") Long merchantId,
                                              @Param("limit") Integer limit);
    
    /**
     * 查询需要通知的异常记录
     */
    List<ExceptionRecord> selectNeedNotification();
    
    /**
     * 查询需要升级的异常记录
     */
    List<ExceptionRecord> selectNeedEscalation();
    
    /**
     * 删除过期的异常记录（逻辑删除）
     */
    Integer deleteExpiredExceptions(@Param("days") Integer days);
}
