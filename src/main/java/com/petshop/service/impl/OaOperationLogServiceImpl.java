package com.petshop.service.impl;

import com.petshop.entity.OaOperationLog;
import com.petshop.service.impl.OaOperationLogServiceImpl;


import com.petshop.service.OaOperationLogService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OaOperationLogServiceImpl implements OaOperationLogService {

    @Override
    public void logOperation(Integer merchantId, Integer operatorId, String operatorName, String operationType, String objectType, Integer objectId, String detail, String beforeData, String afterData, String ipAddress, String userAgent, String remark) {
        // TODO: implement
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
    public List<OaOperationLog> findByMerchantAndTimeRange(Integer merchantId, LocalDateTime startTime, LocalDateTime endTime) {
        return List.of();
    }

    @Override
    public List<OaOperationLog> findByOperationType(Integer merchantId, String operationType) {
        return List.of();
    }
}
