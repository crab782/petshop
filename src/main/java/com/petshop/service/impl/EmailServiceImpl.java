package com.petshop.service.impl;

import com.petshop.service.impl.EmailServiceImpl;


import com.petshop.service.EmailService;


import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class EmailServiceImpl implements EmailService {

    @Override
    public void sendSimpleEmail(String to, String subject, String content) {
        // TODO: implement
    }

    @Override
    public void sendHtmlEmail(String to, String subject, String htmlContent) {
        // TODO: implement
    }

    @Override
    public void sendEmailWithAttachment(String to, String subject, String content, File attachment) {
        // TODO: implement
    }

    @Override
    public void sendEmailWithAttachments(String to, String subject, String content, File[] attachments) {
        // TODO: implement
    }

    @Override
    public void sendTemplateEmail(String to, String subject, String templateName, Map<String, Object> variables) {
        // TODO: implement
    }

    @Override
    public boolean testConnection() {
        return false;
    }
}
