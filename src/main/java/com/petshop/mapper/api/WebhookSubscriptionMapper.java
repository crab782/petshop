package com.petshop.mapper.api;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.api.WebhookSubscription;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

/**
 * Webhook订阅 Mapper 接口
 */
@Mapper
@Component("apiWebhookSubscriptionMapper")
public interface WebhookSubscriptionMapper extends BaseMapper<WebhookSubscription> {
}
