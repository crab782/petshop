package com.petshop.service.impl;

import com.petshop.service.impl.SmsServiceImpl;


import com.petshop.service.SmsService;


import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class SmsServiceImpl implements SmsService {

    @Override
    public void sendSms(String phone, String content) {
        // TODO: implement
    }

    @Override
    public void sendTemplateSms(String phone, String templateCode, Map<String, String> params) {
        // TODO: implement
    }

    @Override
    public void sendBatchSms(String[] phones, String content) {
        // TODO: implement
    }

    @Override
    public boolean testConnection() {
        return false;
    }

    @Override
    public String getProviderName() {
        return "";
    }
}
