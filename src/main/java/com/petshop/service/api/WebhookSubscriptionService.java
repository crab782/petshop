package com.petshop.service.api;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.api.WebhookSubscriptionCreateDTO;
import com.petshop.dto.api.WebhookSubscriptionDTO;
import com.petshop.entity.api.WebhookSubscription;

import java.util.List;

/**
 * Webhook 订阅服务接口
 */
public interface WebhookSubscriptionService extends IService<WebhookSubscription> {

    /**
     * 创建 Webhook 订阅
     *
     * @param dto 创建请求
     * @return Webhook 订阅 DTO
     */
    WebhookSubscriptionDTO createSubscription(WebhookSubscriptionCreateDTO dto);

    /**
     * 根据 ID 获取订阅
     *
     * @param subscriptionId 订阅 ID
     * @return Webhook 订阅 DTO
     */
    WebhookSubscriptionDTO getSubscriptionById(Integer subscriptionId);

    /**
     * 根据应用 ID 获取订阅列表
     *
     * @param appId 应用 ID
     * @return Webhook 订阅列表
     */
    List<WebhookSubscriptionDTO> getSubscriptionsByAppId(Integer appId);

    /**
     * 根据事件类型获取订阅列表
     *
     * @param eventType 事件类型
     * @return Webhook 订阅列表
     */
    List<WebhookSubscription> getSubscriptionsByEventType(String eventType);

    /**
     * 删除订阅
     *
     * @param subscriptionId 订阅 ID
     * @return 操作是否成功
     */
    boolean deleteSubscription(Integer subscriptionId);

    /**
     * 启用订阅
     *
     * @param subscriptionId 订阅 ID
     * @return 操作是否成功
     */
    boolean enableSubscription(Integer subscriptionId);

    /**
     * 禁用订阅
     *
     * @param subscriptionId 订阅 ID
     * @return 操作是否成功
     */
    boolean disableSubscription(Integer subscriptionId);

    /**
     * 发送 Webhook
     *
     * @param webhookEvent Webhook 事件
     */
    void sendWebhook(com.petshop.entity.api.WebhookEvent webhookEvent);
}
