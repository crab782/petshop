package com.petshop.service;

import java.util.Map;

public interface SmsService {
    void sendSms(String phone, String content);
    void sendTemplateSms(String phone, String templateCode, Map<String, String> params);
    void sendBatchSms(String[] phones, String content);
    boolean testConnection();
    String getProviderName();
}
