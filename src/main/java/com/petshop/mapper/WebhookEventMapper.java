package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.WebhookEvent;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

@Mapper
@Component("baseWebhookEventMapper")
public interface WebhookEventMapper extends BaseMapper<WebhookEvent> {
}
