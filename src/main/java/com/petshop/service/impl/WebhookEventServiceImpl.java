package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.WebhookEvent;
import com.petshop.mapper.WebhookEventMapper;
import com.petshop.service.WebhookEventService;
import org.springframework.stereotype.Service;

@Service
public class WebhookEventServiceImpl extends ServiceImpl<WebhookEventMapper, WebhookEvent> implements WebhookEventService {
}
