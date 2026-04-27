package com.petshop.mapper.api;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.api.WebhookEvent;
import org.apache.ibatis.annotations.Mapper;

/**
 * Webhook事件 Mapper 接口
 */
@Mapper
public interface WebhookEventMapper extends BaseMapper<WebhookEvent> {
}
