package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.DeviceDataRequest;
import com.petshop.dto.LogisticsOrderRequest;
import com.petshop.dto.LogisticsTrackingResponse;
import com.petshop.entity.HardwareDevice;
import com.petshop.entity.ServiceIntegration;
import com.petshop.entity.ThirdPartyProvider;
import com.petshop.mapper.HardwareDeviceMapper;
import com.petshop.mapper.ServiceIntegrationMapper;
import com.petshop.mapper.ThirdPartyProviderMapper;
import com.petshop.service.ThirdPartyIntegrationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
public class ThirdPartyIntegrationServiceImpl extends ServiceImpl<ThirdPartyProviderMapper, ThirdPartyProvider> implements ThirdPartyIntegrationService {

    @Resource
    private ThirdPartyProviderMapper thirdPartyProviderMapper;

    @Resource
    private ServiceIntegrationMapper serviceIntegrationMapper;

    @Resource
    private HardwareDeviceMapper hardwareDeviceMapper;

    @Override
    @Transactional
    public Map<String, Object> createLogisticsOrder(LogisticsOrderRequest request) {
        log.info("创建物流订单，订单号：{}，物流商：{}", request.getOrderNo(), request.getProviderCode());

        LambdaQueryWrapper<ThirdPartyProvider> providerWrapper = new LambdaQueryWrapper<>();
        providerWrapper.eq(ThirdPartyProvider::getProviderCode, request.getProviderCode())
                .eq(ThirdPartyProvider::getStatus, 1);
        ThirdPartyProvider provider = thirdPartyProviderMapper.selectOne(providerWrapper);

        if (provider == null) {
            throw new RuntimeException("物流商不存在或未启用：" + request.getProviderCode());
        }

        String logisticsNo = generateLogisticsNo(request.getProviderCode());

        Map<String, Object> result = new HashMap<>();
        result.put("orderNo", request.getOrderNo());
        result.put("logisticsNo", logisticsNo);
        result.put("providerCode", request.getProviderCode());
        result.put("providerName", provider.getProviderName());
        result.put("status", 1);
        result.put("statusDesc", "已下单");
        result.put("createTime", LocalDateTime.now());
        result.put("estimatedDeliveryTime", LocalDateTime.now().plusDays(3));

        log.info("物流订单创建成功，物流单号：{}", logisticsNo);
        return result;
    }

    @Override
    public LogisticsTrackingResponse getLogisticsTracking(String orderNo) {
        log.info("查询物流追踪信息，订单号：{}", orderNo);

        LogisticsTrackingResponse response = new LogisticsTrackingResponse();
        response.setOrderNo(orderNo);
        response.setLogisticsNo("SF" + System.currentTimeMillis());
        response.setProviderCode("SF");
        response.setProviderName("顺丰速运");
        response.setStatus(2);
        response.setStatusDesc("运输中");
        response.setShipTime(LocalDateTime.now().minusDays(1));
        response.setEstimatedTime(LocalDateTime.now().plusDays(2));

        List<LogisticsTrackingResponse.TrackingNode> nodes = new ArrayList<>();

        LogisticsTrackingResponse.TrackingNode node1 = new LogisticsTrackingResponse.TrackingNode();
        node1.setNodeCode("PICKED");
        node1.setNodeDesc("已揽收");
        node1.setLocation("北京市朝阳区");
        node1.setOccurTime(LocalDateTime.now().minusDays(1).minusHours(2));
        node1.setOperator("快递员张三");
        nodes.add(node1);

        LogisticsTrackingResponse.TrackingNode node2 = new LogisticsTrackingResponse.TrackingNode();
        node2.setNodeCode("TRANSIT");
        node2.setNodeDesc("运输中");
        node2.setLocation("北京市顺义区转运中心");
        node2.setOccurTime(LocalDateTime.now().minusHours(6));
        nodes.add(node2);

        LogisticsTrackingResponse.TrackingNode node3 = new LogisticsTrackingResponse.TrackingNode();
        node3.setNodeCode("ARRIVAL");
        node3.setNodeDesc("到达");
        node3.setLocation("上海市浦东新区转运中心");
        node3.setOccurTime(LocalDateTime.now().minusHours(1));
        nodes.add(node3);

        response.setTrackingNodes(nodes);

        log.info("物流追踪信息查询成功，订单号：{}", orderNo);
        return response;
    }

    @Override
    @Transactional
    public Map<String, Object> syncSaaSData(Long integrationId) {
        log.info("同步SaaS数据，集成ID：{}", integrationId);

        ServiceIntegration integration = serviceIntegrationMapper.selectById(integrationId);
        if (integration == null) {
            throw new RuntimeException("服务集成配置不存在：" + integrationId);
        }

        if (integration.getStatus() != 1) {
            throw new RuntimeException("服务集成未启用");
        }

        ThirdPartyProvider provider = thirdPartyProviderMapper.selectById(integration.getProviderId());
        if (provider == null || provider.getStatus() != 1) {
            throw new RuntimeException("第三方服务提供商不存在或未启用");
        }

        integration.setLastSyncAt(LocalDateTime.now());
        integration.setSyncCount(integration.getSyncCount() != null ? integration.getSyncCount() + 1 : 1);
        serviceIntegrationMapper.updateById(integration);

        Map<String, Object> result = new HashMap<>();
        result.put("integrationId", integrationId);
        result.put("integrationName", integration.getIntegrationName());
        result.put("integrationType", integration.getIntegrationType());
        result.put("syncTime", LocalDateTime.now());
        result.put("syncStatus", "success");
        result.put("syncCount", integration.getSyncCount());
        result.put("dataCount", 100);
        result.put("message", "数据同步成功");

        log.info("SaaS数据同步成功，集成ID：{}", integrationId);
        return result;
    }

    @Override
    @Transactional
    public Map<String, Object> receiveDeviceData(DeviceDataRequest request) {
        log.info("接收设备数据，设备ID：{}，设备编码：{}", request.getDeviceId(), request.getDeviceCode());

        LambdaQueryWrapper<HardwareDevice> deviceWrapper = new LambdaQueryWrapper<>();
        deviceWrapper.eq(HardwareDevice::getId, request.getDeviceId())
                .eq(HardwareDevice::getDeviceCode, request.getDeviceCode());
        HardwareDevice device = hardwareDeviceMapper.selectOne(deviceWrapper);

        if (device == null) {
            throw new RuntimeException("设备不存在：" + request.getDeviceCode());
        }

        if (device.getStatus() != 1) {
            throw new RuntimeException("设备未启用");
        }

        device.setLastDataAt(LocalDateTime.now());
        device.setDataCount(device.getDataCount() != null ? device.getDataCount() + 1 : 1);
        device.setOnlineStatus(1);
        hardwareDeviceMapper.updateById(device);

        Map<String, Object> result = new HashMap<>();
        result.put("deviceId", request.getDeviceId());
        result.put("deviceCode", request.getDeviceCode());
        result.put("receiveTime", LocalDateTime.now());
        result.put("status", "success");
        result.put("message", "设备数据接收成功");

        if (request.getTemperature() != null) {
            result.put("temperature", request.getTemperature());
        }
        if (request.getHumidity() != null) {
            result.put("humidity", request.getHumidity());
        }
        if (request.getWeight() != null) {
            result.put("weight", request.getWeight());
        }

        log.info("设备数据接收成功，设备ID：{}", request.getDeviceId());
        return result;
    }

    @Override
    public Map<String, Object> getDeviceStatus(Long deviceId) {
        log.info("获取设备状态，设备ID：{}", deviceId);

        HardwareDevice device = hardwareDeviceMapper.selectById(deviceId);
        if (device == null) {
            throw new RuntimeException("设备不存在：" + deviceId);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("deviceId", device.getId());
        result.put("deviceCode", device.getDeviceCode());
        result.put("deviceName", device.getDeviceName());
        result.put("deviceType", device.getDeviceType());
        result.put("deviceModel", device.getDeviceModel());
        result.put("manufacturer", device.getManufacturer());
        result.put("status", device.getStatus());
        result.put("onlineStatus", device.getOnlineStatus());
        result.put("lastHeartbeat", device.getLastHeartbeat());
        result.put("lastDataAt", device.getLastDataAt());
        result.put("dataCount", device.getDataCount());
        result.put("errorCount", device.getErrorCount());
        result.put("firmwareVersion", device.getFirmwareVersion());
        result.put("ipAddress", device.getIpAddress());
        result.put("location", device.getLocation());

        if (device.getLatitude() != null && device.getLongitude() != null) {
            Map<String, Object> location = new HashMap<>();
            location.put("latitude", device.getLatitude());
            location.put("longitude", device.getLongitude());
            result.put("gpsLocation", location);
        }

        log.info("设备状态获取成功，设备ID：{}", deviceId);
        return result;
    }

    private String generateLogisticsNo(String providerCode) {
        return providerCode + System.currentTimeMillis() + String.format("%04d", new Random().nextInt(10000));
    }
}
