package com.petshop.integration.logistics.adapter;

import com.petshop.integration.logistics.*;
import com.petshop.integration.logistics.exception.LogisticsException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "integration.logistics.sf", name = "enabled", havingValue = "true")
public class SFLogisticsAdapter implements LogisticsAdapter {

    private final LogisticsConfig config;
    private final RestTemplate restTemplate = new RestTemplate();
    private static final String PROVIDER_CODE = "SF";
    private static final String PROVIDER_NAME = "顺丰速运";
    private static final DateTimeFormatter TIMESTAMP_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @Override
    public String getProviderCode() {
        return PROVIDER_CODE;
    }

    @Override
    public String getProviderName() {
        return PROVIDER_NAME;
    }

    @Override
    public LogisticsResult.CreateOrderResult createOrder(LogisticsRequest.CreateOrder request) {
        try {
            log.info("顺丰下单: {}", request.getOrderId());
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            Map<String, Object> requestBody = buildCreateOrderRequest(request, sfConfig);
            String url = sfConfig.getApiUrl() + "/order/v1/create";
            ResponseEntity<Map> response = sendRequest(url, requestBody, sfConfig);
            return parseCreateOrderResponse(response.getBody());
        } catch (Exception e) {
            log.error("顺丰下单失败: {}", e.getMessage(), e);
            throw new LogisticsException(PROVIDER_CODE, "CREATE_ORDER_FAILED", "顺丰下单失败: " + e.getMessage(), e);
        }
    }

    @Override
    public LogisticsResult.QueryResult queryOrder(String trackingNumber) {
        try {
            log.info("顺丰查询运单: {}", trackingNumber);
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("trackingNumber", trackingNumber);
            String url = sfConfig.getApiUrl() + "/order/v1/query";
            ResponseEntity<Map> response = sendRequest(url, requestBody, sfConfig);
            return parseQueryResponse(response.getBody());
        } catch (Exception e) {
            log.error("顺丰查询运单失败: {}", e.getMessage(), e);
            throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "顺丰查询运单失败: " + e.getMessage(), e);
        }
    }

    @Override
    public LogisticsResult.SubscribeResult subscribeTracking(LogisticsRequest.Subscribe request) {
        try {
            log.info("顺丰订阅物流跟踪: {}", request.getTrackingNumber());
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("trackingNumber", request.getTrackingNumber());
            requestBody.put("callbackUrl", request.getCallbackUrl());
            requestBody.put("phone", request.getPhone());
            String url = sfConfig.getApiUrl() + "/tracking/v1/subscribe";
            ResponseEntity<Map> response = sendRequest(url, requestBody, sfConfig);
            return parseSubscribeResponse(response.getBody());
        } catch (Exception e) {
            log.error("顺丰订阅物流跟踪失败: {}", e.getMessage(), e);
            throw new LogisticsException(PROVIDER_CODE, "SUBSCRIBE_FAILED", "顺丰订阅物流跟踪失败: " + e.getMessage(), e);
        }
    }

    @Override
    public LogisticsResult.LabelResult generateLabel(LogisticsRequest.Label request) {
        try {
            log.info("顺丰生成电子面单: {}", request.getTrackingNumber());
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("trackingNumber", request.getTrackingNumber());
            requestBody.put("format", request.getFormat() != null ? request.getFormat() : "PDF");
            requestBody.put("size", request.getSize() != null ? request.getSize() : "100x150");
            String url = sfConfig.getApiUrl() + "/label/v1/generate";
            ResponseEntity<Map> response = sendRequest(url, requestBody, sfConfig);
            return parseLabelResponse(response.getBody());
        } catch (Exception e) {
            log.error("顺丰生成电子面单失败: {}", e.getMessage(), e);
            throw new LogisticsException(PROVIDER_CODE, "GENERATE_LABEL_FAILED", "顺丰生成电子面单失败: " + e.getMessage(), e);
        }
    }

    @Override
    public LogisticsResult.CancelResult cancelOrder(String trackingNumber) {
        try {
            log.info("顺丰取消订单: {}", trackingNumber);
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("trackingNumber", trackingNumber);
            String url = sfConfig.getApiUrl() + "/order/v1/cancel";
            ResponseEntity<Map> response = sendRequest(url, requestBody, sfConfig);
            return parseCancelResponse(response.getBody());
        } catch (Exception e) {
            log.error("顺丰取消订单失败: {}", e.getMessage(), e);
            throw new LogisticsException(PROVIDER_CODE, "CANCEL_ORDER_FAILED", "顺丰取消订单失败: " + e.getMessage(), e);
        }
    }

    @Override
    public List<LogisticsResult.TrackInfo> getTrackingInfo(String trackingNumber) {
        try {
            log.info("顺丰获取物流轨迹: {}", trackingNumber);
            LogisticsResult.QueryResult queryResult = queryOrder(trackingNumber);
            return queryResult.getTrackInfoList() != null ? queryResult.getTrackInfoList() : new ArrayList<>();
        } catch (Exception e) {
            log.error("顺丰获取物流轨迹失败: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }

    @Override
    public boolean healthCheck() {
        try {
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            String url = sfConfig.getApiUrl() + "/health";
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            return response.getStatusCode() == HttpStatus.OK;
        } catch (Exception e) {
            log.error("顺丰健康检查失败: {}", e.getMessage());
            return false;
        }
    }

    private Map<String, Object> buildCreateOrderRequest(LogisticsRequest.CreateOrder request, LogisticsConfig.SFConfig sfConfig) {
        Map<String, Object> body = new HashMap<>();
        body.put("orderId", request.getOrderId());
        body.put("custId", sfConfig.getCustId());
        body.put("monthlyCard", sfConfig.getMonthlyCard());
        Map<String, Object> sender = new HashMap<>();
        sender.put("name", request.getSenderName());
        sender.put("phone", request.getSenderPhone());
        sender.put("province", request.getSenderProvince());
        sender.put("city", request.getSenderCity());
        sender.put("district", request.getSenderDistrict());
        sender.put("address", request.getSenderAddress());
        body.put("sender", sender);
        Map<String, Object> receiver = new HashMap<>();
        receiver.put("name", request.getReceiverName());
        receiver.put("phone", request.getReceiverPhone());
        receiver.put("province", request.getReceiverProvince());
        receiver.put("city", request.getReceiverCity());
        receiver.put("district", request.getReceiverDistrict());
        receiver.put("address", request.getReceiverAddress());
        body.put("receiver", receiver);
        Map<String, Object> cargo = new HashMap<>();
        cargo.put("name", request.getCargoName());
        cargo.put("weight", request.getWeight());
        cargo.put("quantity", request.getQuantity());
        body.put("cargo", cargo);
        body.put("serviceType", request.getServiceType() != null ? request.getServiceType() : "1");
        body.put("payMethod", request.getPayMethod() != null ? request.getPayMethod() : 1);
        body.put("needInsured", request.getNeedInsured() != null ? request.getNeedInsured() : false);
        body.put("insuredValue", request.getInsuredValue());
        body.put("remark", request.getRemark());
        return body;
    }

    private ResponseEntity<Map> sendRequest(String url, Map<String, Object> body, LogisticsConfig.SFConfig sfConfig) {
        String timestamp = LocalDateTime.now().format(TIMESTAMP_FORMATTER);
        String sign = generateSignature(body, sfConfig.getCheckWord(), timestamp);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("partnerId", sfConfig.getPartnerId());
        headers.set("timestamp", timestamp);
        headers.set("sign", sign);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        return restTemplate.exchange(url, HttpMethod.POST, entity, Map.class);
    }

    private String generateSignature(Map<String, Object> body, String checkWord, String timestamp) {
        try {
            String content = body.toString() + timestamp + checkWord;
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] digest = md.digest(content.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString().toUpperCase();
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e);
        }
    }

    @SuppressWarnings("unchecked")
    private LogisticsResult.CreateOrderResult parseCreateOrderResponse(Map<String, Object> response) {
        Boolean success = (Boolean) response.get("success");
        String message = (String) response.get("message");
        if (success != null && success) {
            Map<String, Object> data = (Map<String, Object>) response.get("data");
            return LogisticsResult.CreateOrderResult.builder()
                    .success(true)
                    .message(message)
                    .trackingNumber((String) data.get("trackingNumber"))
                    .orderId((String) data.get("orderId"))
                    .freight(data.get("freight") != null ? new java.math.BigDecimal(data.get("freight").toString()) : null)
                    .estimatedDeliveryTime(data.get("estimatedDeliveryTime") != null ?
                            LocalDateTime.parse((String) data.get("estimatedDeliveryTime"), TIMESTAMP_FORMATTER) : null)
                    .build();
        } else {
            return LogisticsResult.CreateOrderResult.builder()
                    .success(false)
                    .message(message)
                    .build();
        }
    }

    @SuppressWarnings("unchecked")
    private LogisticsResult.QueryResult parseQueryResponse(Map<String, Object> response) {
        Boolean success = (Boolean) response.get("success");
        String message = (String) response.get("message");
        if (success != null && success) {
            Map<String, Object> data = (Map<String, Object>) response.get("data");
            List<Map<String, Object>> tracks = (List<Map<String, Object>>) data.get("tracks");
            List<LogisticsResult.TrackInfo> trackInfoList = new ArrayList<>();
            if (tracks != null) {
                for (Map<String, Object> track : tracks) {
                    trackInfoList.add(LogisticsResult.TrackInfo.builder()
                            .time(LocalDateTime.parse((String) track.get("time"), TIMESTAMP_FORMATTER))
                            .status((String) track.get("status"))
                            .context((String) track.get("context"))
                            .location((String) track.get("location"))
                            .operator((String) track.get("operator"))
                            .build());
                }
            }
            return LogisticsResult.QueryResult.builder()
                    .success(true)
                    .message(message)
                    .trackingNumber((String) data.get("trackingNumber"))
                    .status((String) data.get("status"))
                    .statusDesc((String) data.get("statusDesc"))
                    .trackInfoList(trackInfoList)
                    .build();
        } else {
            return LogisticsResult.QueryResult.builder()
                    .success(false)
                    .message(message)
                    .build();
        }
    }

    @SuppressWarnings("unchecked")
    private LogisticsResult.SubscribeResult parseSubscribeResponse(Map<String, Object> response) {
        Boolean success = (Boolean) response.get("success");
        String message = (String) response.get("message");
        return LogisticsResult.SubscribeResult.builder()
                .success(success != null && success)
                .message(message)
                .build();
    }

    @SuppressWarnings("unchecked")
    private LogisticsResult.LabelResult parseLabelResponse(Map<String, Object> response) {
        Boolean success = (Boolean) response.get("success");
        String message = (String) response.get("message");
        if (success != null && success) {
            Map<String, Object> data = (Map<String, Object>) response.get("data");
            return LogisticsResult.LabelResult.builder()
                    .success(true)
                    .message(message)
                    .trackingNumber((String) data.get("trackingNumber"))
                    .labelUrl((String) data.get("labelUrl"))
                    .format((String) data.get("format"))
                    .build();
        } else {
            return LogisticsResult.LabelResult.builder()
                    .success(false)
                    .message(message)
                    .build();
        }
    }

    @SuppressWarnings("unchecked")
    private LogisticsResult.CancelResult parseCancelResponse(Map<String, Object> response) {
        Boolean success = (Boolean) response.get("success");
        String message = (String) response.get("message");
        return LogisticsResult.CancelResult.builder()
                .success(success != null && success)
                .message(message)
                .build();
    }
}
