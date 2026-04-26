package com.petshop.integration.logistics;

import java.util.List;

public interface LogisticsAdapter {

    String getProviderCode();

    String getProviderName();

    LogisticsResult.CreateOrderResult createOrder(LogisticsRequest.CreateOrder request);

    LogisticsResult.QueryResult queryOrder(String trackingNumber);

    LogisticsResult.SubscribeResult subscribeTracking(LogisticsRequest.Subscribe request);

    LogisticsResult.LabelResult generateLabel(LogisticsRequest.Label request);

    LogisticsResult.CancelResult cancelOrder(String trackingNumber);

    List<LogisticsResult.TrackInfo> getTrackingInfo(String trackingNumber);

    boolean healthCheck();
}
