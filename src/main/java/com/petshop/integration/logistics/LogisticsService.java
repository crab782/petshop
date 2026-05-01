package com.petshop.integration.logistics;

import com.petshop.integration.logistics.exception.LogisticsException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import jakarta.annotation.PostConstruct;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class LogisticsService {

    private final LogisticsConfig config;
    private final List<LogisticsAdapter> adapters;
    private final Map<String, LogisticsAdapter> adapterMap = new ConcurrentHashMap<>();

    @PostConstruct
    public void init() {
        for (LogisticsAdapter adapter : adapters) {
            String code = adapter.getProviderCode().toUpperCase();
            if (config.isProviderEnabled(code)) {
                adapterMap.put(code, adapter);
                log.info("已加载物流适配器: {} - {}", code, adapter.getProviderName());
            }
        }
    }

    public LogisticsAdapter getAdapter(String providerCode) {
        LogisticsAdapter adapter = adapterMap.get(providerCode.toUpperCase());
        if (adapter == null) {
            throw new LogisticsException("物流服务商未启用或不存在: " + providerCode);
        }
        return adapter;
    }

    public List<String> getAvailableProviders() {
        return new ArrayList<>(adapterMap.keySet());
    }

    public LogisticsResult.CreateOrderResult createOrder(String providerCode, LogisticsRequest.CreateOrder request) {
        return executeWithRetry(providerCode, adapter -> adapter.createOrder(request));
    }

    public LogisticsResult.QueryResult queryOrder(String providerCode, String trackingNumber) {
        return executeWithRetry(providerCode, adapter -> adapter.queryOrder(trackingNumber));
    }

    public LogisticsResult.SubscribeResult subscribeTracking(String providerCode, LogisticsRequest.Subscribe request) {
        return executeWithRetry(providerCode, adapter -> adapter.subscribeTracking(request));
    }

    public LogisticsResult.LabelResult generateLabel(String providerCode, LogisticsRequest.Label request) {
        return executeWithRetry(providerCode, adapter -> adapter.generateLabel(request));
    }

    public LogisticsResult.CancelResult cancelOrder(String providerCode, String trackingNumber) {
        return executeWithRetry(providerCode, adapter -> adapter.cancelOrder(trackingNumber));
    }

    public List<LogisticsResult.TrackInfo> getTrackingInfo(String providerCode, String trackingNumber) {
        return executeWithRetry(providerCode, adapter -> adapter.getTrackingInfo(trackingNumber));
    }

    public List<LogisticsResult.HealthCheckResult> healthCheckAll() {
        List<LogisticsResult.HealthCheckResult> results = new ArrayList<>();
        for (Map.Entry<String, LogisticsAdapter> entry : adapterMap.entrySet()) {
            try {
                boolean healthy = entry.getValue().healthCheck();
                results.add(LogisticsResult.HealthCheckResult.builder()
                        .providerCode(entry.getKey())
                        .providerName(entry.getValue().getProviderName())
                        .healthy(healthy)
                        .checkTime(java.time.LocalDateTime.now())
                        .message(healthy ? "正常" : "异常")
                        .build());
            } catch (Exception e) {
                results.add(LogisticsResult.HealthCheckResult.builder()
                        .providerCode(entry.getKey())
                        .providerName(entry.getValue().getProviderName())
                        .healthy(false)
                        .checkTime(java.time.LocalDateTime.now())
                        .message(e.getMessage())
                        .build());
            }
        }
        return results;
    }

    @FunctionalInterface
    private interface LogisticsOperation<T> {
        T execute(LogisticsAdapter adapter);
    }

    private <T> T executeWithRetry(String providerCode, LogisticsOperation<T> operation) {
        LogisticsAdapter adapter = getAdapter(providerCode);
        LogisticsConfig.ProviderConfig providerConfig = getProviderConfig(providerCode);
        int maxRetries = providerConfig.getRetryTimes() != null ? providerConfig.getRetryTimes() : 3;
        int retryCount = 0;
        Exception lastException = null;

        while (retryCount <= maxRetries) {
            try {
                return operation.execute(adapter);
            } catch (Exception e) {
                lastException = e;
                retryCount++;
                if (retryCount <= maxRetries) {
                    log.warn("物流操作失败，第{}次重试: {}", retryCount, e.getMessage());
                    try {
                        Thread.sleep(1000L * retryCount);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        break;
                    }
                }
            }
        }

        throw new LogisticsException("物流操作失败，已重试" + maxRetries + "次: " + lastException.getMessage(), lastException);
    }

    private LogisticsConfig.ProviderConfig getProviderConfig(String providerCode) {
        switch (providerCode.toUpperCase()) {
            case "SF":
                return config.getSf();
            case "JD":
                return config.getJd();
            case "ZTO":
                return config.getZto();
            case "YTO":
                return config.getYto();
            default:
                return new LogisticsConfig.ProviderConfig();
        }
    }
}
