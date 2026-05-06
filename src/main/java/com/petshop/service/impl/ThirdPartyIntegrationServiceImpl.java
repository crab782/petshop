package com.petshop.service.impl;

import com.petshop.service.impl.ThirdPartyIntegrationServiceImpl;


import com.petshop.dto.DeviceDataRequest;
import com.petshop.dto.LogisticsOrderRequest;
import com.petshop.dto.LogisticsTrackingResponse;
import com.petshop.service.ThirdPartyIntegrationService;


import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class ThirdPartyIntegrationServiceImpl implements ThirdPartyIntegrationService {

    @Override
    public Map<String, Object> createLogisticsOrder(LogisticsOrderRequest request) {
        return Map.of();
    }

    @Override
    public LogisticsTrackingResponse getLogisticsTracking(String orderNo) {
        return null;
    }

    @Override
    public Map<String, Object> syncSaaSData(Long integrationId) {
        return Map.of();
    }

    @Override
    public Map<String, Object> receiveDeviceData(DeviceDataRequest request) {
        return Map.of();
    }

    @Override
    public Map<String, Object> getDeviceStatus(Long deviceId) {
        return Map.of();
    }
}
