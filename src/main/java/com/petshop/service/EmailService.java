package com.petshop.service;

import java.io.File;
import java.util.Map;

public interface EmailService {
    void sendSimpleEmail(String to, String subject, String content);
    void sendHtmlEmail(String to, String subject, String htmlContent);
    void sendEmailWithAttachment(String to, String subject, String content, File attachment);
    void sendEmailWithAttachments(String to, String subject, String content, File[] attachments);
    void sendTemplateEmail(String to, String subject, String templateName, Map<String, Object> variables);
    boolean testConnection();
}
