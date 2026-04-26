package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.OaOperationLog;
import com.petshop.mapper.OaOperationLogMapper;
import com.petshop.service.OaOperationLogService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * OA 操作日志服务实现
 */
@Service
public class OaOperationLogServiceImpl extends ServiceImpl<OaOperationLogMapper, OaOperationLog> 
        implements OaOperationLogService {

    @Override
    public void logOperation(Integer merchantId, Integer operatorId, String operatorName,
                             String operationType, String objectType, Integer objectId,
                             String detail, String beforeData, String afterData,
                             String ipAddress, String userAgent, String remark) {
        OaOperationLog log = OaOperationLog.builder()
                .merchantId(merchantId)
                .operatorId(operatorId)
                .operatorName(operatorName)
                .operationType(operationType)
                .objectType(objectType)
                .objectId(objectId)
                .detail(detail)
                .beforeData(beforeData)
                .afterData(afterData)
                .ipAddress(ipAddress)
                .userAgent(userAgent)
                .operationTime(LocalDateTime.now())
                .remark(remark)
                .build();
        
        save(log);
    }

    @Override
    public List<OaOperationLog> findByOperatorId(Integer operatorId) {
        LambdaQueryWrapper<OaOperationLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OaOperationLog::getOperatorId, operatorId)
               .orderByDesc(OaOperationLog::getOperationTime);
        return list(wrapper);
    }

    @Override
    public List<OaOperationLog> findByObject(String objectType, Integer objectId) {
        LambdaQueryWrapper<OaOperationLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OaOperationLog::getObjectType, objectType)
               .eq(OaOperationLog::getObjectId, objectId)
               .orderByDesc(OaOperationLog::getOperationTime);
        return list(wrapper);
    }

    @Override
    public List<OaOperationLog> findByMerchantAndTimeRange(Integer merchantId,
                                                            LocalDateTime startTime,
                                                            LocalDateTime endTime) {
        LambdaQueryWrapper<OaOperationLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OaOperationLog::getMerchantId, merchantId)
               .ge(OaOperationLog::getOperationTime, startTime)
               .le(OaOperationLog::getOperationTime, endTime)
               .orderByDesc(OaOperationLog::getOperationTime);
        return list(wrapper);
    }

    @Override
    public List<OaOperationLog> findByOperationType(Integer merchantId, String operationType) {
        LambdaQueryWrapper<OaOperationLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OaOperationLog::getMerchantId, merchantId)
               .eq(OaOperationLog::getOperationType, operationType)
               .orderByDesc(OaOperationLog::getOperationTime);
        return list(wrapper);
    }
}
