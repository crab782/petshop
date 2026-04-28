package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.DeviceDataRequest;
import com.petshop.dto.LogisticsOrderRequest;
import com.petshop.dto.LogisticsTrackingResponse;
import com.petshop.entity.ThirdPartyProvider;

import java.util.Map;

public interface ThirdPartyIntegrationService extends IService<ThirdPartyProvider> {

    Map<String, Object> createLogisticsOrder(LogisticsOrderRequest request);

    LogisticsTrackingResponse getLogisticsTracking(String orderNo);

    Map<String, Object> syncSaaSData(Long integrationId);

    Map<String, Object> receiveDeviceData(DeviceDataRequest request);

    Map<String, Object> getDeviceStatus(Long deviceId);
}
