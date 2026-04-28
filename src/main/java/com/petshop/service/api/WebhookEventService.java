package com.petshop.service.api;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.api.WebhookEvent;

import java.util.List;

/**
 * Webhook 事件服务接口
 */
public interface WebhookEventService extends IService<WebhookEvent> {

    /**
     * 创建 Webhook 事件
     *
     * @param subscriptionId 订阅 ID
     * @param eventType 事件类型
     * @param eventData 事件数据
     * @return Webhook 事件实体
     */
    WebhookEvent createEvent(Integer subscriptionId, String eventType, String eventData);

    /**
     * 根据 ID 获取事件
     *
     * @param eventId 事件 ID
     * @return Webhook 事件实体
     */
    WebhookEvent getEventById(Integer eventId);

    /**
     * 根据订阅 ID 获取事件列表
     *
     * @param subscriptionId 订阅 ID
     * @param limit 数量限制
     * @return Webhook 事件列表
     */
    List<WebhookEvent> getEventsBySubscriptionId(Integer subscriptionId, Integer limit);

    /**
     * 获取失败的事件列表
     *
     * @param limit 数量限制
     * @return Webhook 事件列表
     */
    List<WebhookEvent> getFailedEvents(Integer limit);

    /**
     * 更新事件状态
     *
     * @param eventId 事件 ID
     * @param status 状态
     * @param httpStatus HTTP 状态码
     * @param responseBody 响应内容
     * @return 操作是否成功
     */
    boolean updateEventStatus(Integer eventId, String status, Integer httpStatus, String responseBody);

    /**
     * 增加重试次数
     *
     * @param eventId 事件 ID
     * @return 操作是否成功
     */
    boolean incrementRetryCount(Integer eventId);
}
