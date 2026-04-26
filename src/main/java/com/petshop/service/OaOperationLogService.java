package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.OaOperationLog;

import java.time.LocalDateTime;
import java.util.List;

/**
 * OA 操作日志服务接口
 */
public interface OaOperationLogService extends IService<OaOperationLog> {

    /**
     * 记录操作日志
     */
    void logOperation(Integer merchantId, Integer operatorId, String operatorName,
                      String operationType, String objectType, Integer objectId,
                      String detail, String beforeData, String afterData,
                      String ipAddress, String userAgent, String remark);

    /**
     * 根据操作人 ID 查询日志
     */
    List<OaOperationLog> findByOperatorId(Integer operatorId);

    /**
     * 根据对象查询日志
     */
    List<OaOperationLog> findByObject(String objectType, Integer objectId);

    /**
     * 根据商家 ID 和时间范围查询日志
     */
    List<OaOperationLog> findByMerchantAndTimeRange(Integer merchantId,
                                                      LocalDateTime startTime,
                                                      LocalDateTime endTime);

    /**
     * 根据操作类型查询日志
     */
    List<OaOperationLog> findByOperationType(Integer merchantId, String operationType);
}
