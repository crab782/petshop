package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.WebhookSubscription;
import com.petshop.mapper.WebhookSubscriptionMapper;
import com.petshop.service.WebhookSubscriptionService;
import org.springframework.stereotype.Service;

@Service
public class WebhookSubscriptionServiceImpl extends ServiceImpl<WebhookSubscriptionMapper, WebhookSubscription> implements WebhookSubscriptionService {
}
