package com.petshop.service.impl;

import com.petshop.service.OaOperationLogService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.OaOperationLog;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class OaOperationLogServiceImpl extends ServiceImpl<BaseMapper<OaOperationLog>, OaOperationLog> implements OaOperationLogService {

    public OaOperationLogServiceImpl() { super(); }

    @Override
    public void logOperation(Integer merchantId, Integer operatorId, String operatorName,
                      String operationType, String objectType, Integer objectId,
                      String detail, String beforeData, String afterData,
                      String ipAddress, String userAgent, String remark) {
        // TODO
    }

    @Override
    public List<OaOperationLog> findByOperatorId(Integer operatorId) {
        return List.of();
    }

    @Override
    public List<OaOperationLog> findByObject(String objectType, Integer objectId) {
        return List.of();
    }

    @Override
    public List<OaOperationLog> findByMerchantAndTimeRange(Integer merchantId,
                                                      LocalDateTime startTime,
                                                      LocalDateTime endTime) {
        return List.of();
    }

    @Override
    public List<OaOperationLog> findByOperationType(Integer merchantId, String operationType) {
        return List.of();
    }

}