package com.petshop.service.impl;

import com.petshop.service.WebhookEventService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.WebhookEvent;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service("webhookEventServiceImpl_com_petshop_service_impl")
public class WebhookEventServiceImpl extends ServiceImpl<BaseMapper<WebhookEvent>, WebhookEvent> implements WebhookEventService {

    public WebhookEventServiceImpl() { super(); }

}