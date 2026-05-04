package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.WebhookSubscription;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

@Mapper
@Component("baseWebhookSubscriptionMapper")
public interface WebhookSubscriptionMapper extends BaseMapper<WebhookSubscription> {
}
