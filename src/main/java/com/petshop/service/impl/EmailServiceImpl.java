package com.petshop.service.impl;

import com.petshop.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.io.File;
import java.util.Map;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailServiceImpl.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@petshop.com}")
    private String from;

    @Override
    public void sendSimpleEmail(String to, String subject, String content) {
        if (mailSender == null) {
            logger.warn("邮件服务未配置，跳过发送: to={}, subject={}", to, subject);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(from);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(content);
            mailSender.send(message);
            logger.info("简单邮件发送成功: to={}", to);
        } catch (Exception e) {
            logger.error("简单邮件发送失败: to={}, error={}", to, e.getMessage());
            throw new RuntimeException("邮件发送失败: " + e.getMessage());
        }
    }

    @Override
    public void sendHtmlEmail(String to, String subject, String htmlContent) {
        if (mailSender == null) {
            logger.warn("邮件服务未配置，跳过发送: to={}, subject={}", to, subject);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            mailSender.send(message);
            logger.info("HTML邮件发送成功: to={}", to);
        } catch (MessagingException e) {
            logger.error("HTML邮件发送失败: to={}, error={}", to, e.getMessage());
            throw new RuntimeException("邮件发送失败: " + e.getMessage());
        }
    }

    @Override
    public void sendEmailWithAttachment(String to, String subject, String content, File attachment) {
        if (mailSender == null) {
            logger.warn("邮件服务未配置，跳过发送: to={}, subject={}", to, subject);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content, true);
            helper.addAttachment(attachment.getName(), attachment);
            mailSender.send(message);
            logger.info("带附件邮件发送成功: to={}, attachment={}", to, attachment.getName());
        } catch (MessagingException e) {
            logger.error("带附件邮件发送失败: to={}, error={}", to, e.getMessage());
            throw new RuntimeException("邮件发送失败: " + e.getMessage());
        }
    }

    @Override
    public void sendEmailWithAttachments(String to, String subject, String content, File[] attachments) {
        if (mailSender == null) {
            logger.warn("邮件服务未配置，跳过发送: to={}, subject={}", to, subject);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content, true);
            for (File attachment : attachments) {
                helper.addAttachment(attachment.getName(), attachment);
            }
            mailSender.send(message);
            logger.info("带多附件邮件发送成功: to={}, attachmentCount={}", to, attachments.length);
        } catch (MessagingException e) {
            logger.error("带多附件邮件发送失败: to={}, error={}", to, e.getMessage());
            throw new RuntimeException("邮件发送失败: " + e.getMessage());
        }
    }

    @Override
    public void sendTemplateEmail(String to, String subject, String templateName, Map<String, Object> variables) {
        String htmlContent = buildEmailTemplate(templateName, variables);
        sendHtmlEmail(to, subject, htmlContent);
    }

    @Override
    public boolean testConnection() {
        if (mailSender == null) {
            logger.warn("邮件服务未配置");
            return false;
        }
        try {
            if (mailSender instanceof org.springframework.mail.javamail.JavaMailSenderImpl) {
                ((org.springframework.mail.javamail.JavaMailSenderImpl) mailSender).testConnection();
            }
            return true;
        } catch (Exception e) {
            logger.error("邮件服务连接测试失败: {}", e.getMessage());
            return false;
        }
    }

    private String buildEmailTemplate(String templateName, Map<String, Object> variables) {
        StringBuilder html = new StringBuilder();
        html.append("<!DOCTYPE html>");
        html.append("<html><head><meta charset='UTF-8'></head><body>");
        html.append("<div style='max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;'>");
        html.append("<div style='background-color: #f5f5f5; padding: 20px; border-radius: 5px;'>");
        if (variables != null) {
            if (variables.containsKey("title")) {
                html.append("<h2 style='color: #333;'>").append(variables.get("title")).append("</h2>");
            }
            if (variables.containsKey("content")) {
                html.append("<p style='color: #666;'>").append(variables.get("content")).append("</p>");
            }
            for (Map.Entry<String, Object> entry : variables.entrySet()) {
                if (!"title".equals(entry.getKey()) && !"content".equals(entry.getKey())) {
                    html.append("<p><strong>").append(entry.getKey()).append(":</strong> ")
                        .append(entry.getValue()).append("</p>");
                }
            }
        }
        html.append("</div>");
        html.append("<div style='margin-top: 20px; text-align: center; color: #999; font-size: 12px;'>");
        html.append("<p>此邮件由系统自动发送，请勿回复。</p>");
        html.append("<p>© 2024 宠物服务平台</p>");
        html.append("</div>");
        html.append("</div></body></html>");
        return html.toString();
    }
}
