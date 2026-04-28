package com.petshop.service.impl;

import com.petshop.service.SmsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class SmsServiceImpl implements SmsService {

    private static final Logger logger = LoggerFactory.getLogger(SmsServiceImpl.class);

    @Value("${sms.provider:mock}")
    private String provider;

    @Value("${sms.access-key:}")
    private String accessKey;

    @Value("${sms.secret-key:}")
    private String secretKey;

    @Value("${sms.sign-name:宠物服务平台}")
    private String signName;

    @Override
    public void sendSms(String phone, String content) {
        logger.info("发送短信: phone={}, content={}", phone, maskPhone(phone));
        
        if ("mock".equals(provider)) {
            mockSendSms(phone, content);
            return;
        }

        if ("aliyun".equals(provider)) {
            sendAliyunSms(phone, content);
        } else if ("tencent".equals(provider)) {
            sendTencentSms(phone, content);
        } else {
            throw new RuntimeException("不支持的短信服务商: " + provider);
        }
    }

    @Override
    public void sendTemplateSms(String phone, String templateCode, Map<String, String> params) {
        logger.info("发送模板短信: phone={}, templateCode={}", phone, templateCode);
        
        if ("mock".equals(provider)) {
            mockSendTemplateSms(phone, templateCode, params);
            return;
        }

        if ("aliyun".equals(provider)) {
            sendAliyunTemplateSms(phone, templateCode, params);
        } else if ("tencent".equals(provider)) {
            sendTencentTemplateSms(phone, templateCode, params);
        } else {
            throw new RuntimeException("不支持的短信服务商: " + provider);
        }
    }

    @Override
    public void sendBatchSms(String[] phones, String content) {
        logger.info("批量发送短信: phoneCount={}", phones.length);
        
        for (String phone : phones) {
            try {
                sendSms(phone, content);
            } catch (Exception e) {
                logger.error("批量发送短信失败: phone={}, error={}", maskPhone(phone), e.getMessage());
            }
        }
    }

    @Override
    public boolean testConnection() {
        if ("mock".equals(provider)) {
            return true;
        }

        try {
            if ("aliyun".equals(provider)) {
                return testAliyunConnection();
            } else if ("tencent".equals(provider)) {
                return testTencentConnection();
            }
            return false;
        } catch (Exception e) {
            logger.error("短信服务连接测试失败: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public String getProviderName() {
        return provider;
    }

    private void mockSendSms(String phone, String content) {
        logger.info("[MOCK] 短信发送成功: phone={}", maskPhone(phone));
    }

    private void mockSendTemplateSms(String phone, String templateCode, Map<String, String> params) {
        logger.info("[MOCK] 模板短信发送成功: phone={}, templateCode={}", maskPhone(phone), templateCode);
    }

    private void sendAliyunSms(String phone, String content) {
        // 阿里云短信发送实现
        // 实际项目中需要引入阿里云SDK
        logger.info("[阿里云] 发送短信: phone={}", maskPhone(phone));
        throw new RuntimeException("阿里云短信服务未配置，请配置access-key和secret-key");
    }

    private void sendAliyunTemplateSms(String phone, String templateCode, Map<String, String> params) {
        // 阿里云模板短信发送实现
        logger.info("[阿里云] 发送模板短信: phone={}, templateCode={}", maskPhone(phone), templateCode);
        throw new RuntimeException("阿里云短信服务未配置，请配置access-key和secret-key");
    }

    private void sendTencentSms(String phone, String content) {
        // 腾讯云短信发送实现
        // 实际项目中需要引入腾讯云SDK
        logger.info("[腾讯云] 发送短信: phone={}", maskPhone(phone));
        throw new RuntimeException("腾讯云短信服务未配置，请配置access-key和secret-key");
    }

    private void sendTencentTemplateSms(String phone, String templateCode, Map<String, String> params) {
        // 腾讯云模板短信发送实现
        logger.info("[腾讯云] 发送模板短信: phone={}, templateCode={}", maskPhone(phone), templateCode);
        throw new RuntimeException("腾讯云短信服务未配置，请配置access-key和secret-key");
    }

    private boolean testAliyunConnection() {
        // 阿里云连接测试
        return accessKey != null && !accessKey.isEmpty() && secretKey != null && !secretKey.isEmpty();
    }

    private boolean testTencentConnection() {
        // 腾讯云连接测试
        return accessKey != null && !accessKey.isEmpty() && secretKey != null && !secretKey.isEmpty();
    }

    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 7) {
            return phone;
        }
        return phone.substring(0, 3) + "****" + phone.substring(phone.length() - 4);
    }
}
