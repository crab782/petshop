package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.WebhookLog;
import com.petshop.mapper.WebhookLogMapper;
import com.petshop.service.WebhookLogService;
import org.springframework.stereotype.Service;

@Service
public class WebhookLogServiceImpl extends ServiceImpl<WebhookLogMapper, WebhookLog> implements WebhookLogService {
}
