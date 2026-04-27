package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.WebhookEvent;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface WebhookEventMapper extends BaseMapper<WebhookEvent> {
}
