package com.petshop.service.impl;

import com.petshop.service.WebhookLogService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.WebhookLog;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class WebhookLogServiceImpl extends ServiceImpl<BaseMapper<WebhookLog>, WebhookLog> implements WebhookLogService {

    public WebhookLogServiceImpl() { super(); }

}