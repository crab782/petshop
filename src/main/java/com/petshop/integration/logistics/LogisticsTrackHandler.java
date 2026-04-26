package com.petshop.integration.logistics;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class LogisticsTrackHandler {

    private final LogisticsService logisticsService;

    @Scheduled(fixedDelay = 300000)
    public void syncTrackingInfo() {
        log.info("开始同步物流跟踪信息: {}", LocalDateTime.now());
        List<String> providers = logisticsService.getAvailableProviders();
        for (String provider : providers) {
            try {
                log.info("同步物流服务商: {}", provider);
            } catch (Exception e) {
                log.error("同步物流跟踪信息失败: {} - {}", provider, e.getMessage());
            }
        }
        log.info("物流跟踪信息同步完成");
    }

    public void handleTrackingCallback(String providerCode, String trackingNumber, List<LogisticsResult.TrackInfo> trackInfoList) {
        log.info("处理物流跟踪回调: {} - {}", providerCode, trackingNumber);
        if (trackInfoList != null && !trackInfoList.isEmpty()) {
            LogisticsResult.TrackInfo latestInfo = trackInfoList.get(trackInfoList.size() - 1);
            handleStatusChange(providerCode, trackingNumber, latestInfo);
        }
    }

    private void handleStatusChange(String providerCode, String trackingNumber, LogisticsResult.TrackInfo trackInfo) {
        log.info("物流状态变更: {} - {} - {}", providerCode, trackingNumber, trackInfo.getStatus());
        String status = trackInfo.getStatus();
        if (status != null) {
            switch (status.toLowerCase()) {
                case "signed":
                case "signed_for":
                case "delivered":
                    handleDelivered(providerCode, trackingNumber, trackInfo);
                    break;
                case "exception":
                case "problem":
                    handleException(providerCode, trackingNumber, trackInfo);
                    break;
                case "rejected":
                case "refused":
                    handleRejected(providerCode, trackingNumber, trackInfo);
                    break;
                default:
                    log.debug("物流状态更新: {} - {} - {}", providerCode, trackingNumber, status);
            }
        }
    }

    private void handleDelivered(String providerCode, String trackingNumber, LogisticsResult.TrackInfo trackInfo) {
        log.info("物流已签收: {} - {}", providerCode, trackingNumber);
    }

    private void handleException(String providerCode, String trackingNumber, LogisticsResult.TrackInfo trackInfo) {
        log.warn("物流异常: {} - {} - {}", providerCode, trackingNumber, trackInfo.getContext());
    }

    private void handleRejected(String providerCode, String trackingNumber, LogisticsResult.TrackInfo trackInfo) {
        log.warn("物流拒收: {} - {}", providerCode, trackingNumber);
    }
}
