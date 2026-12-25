package com.petshop.mapper.api;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.api.WebhookEvent;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

@Mapper
@Component("apiWebhookEventMapper")
public interface WebhookEventMapper extends BaseMapper<WebhookEvent> {
}
