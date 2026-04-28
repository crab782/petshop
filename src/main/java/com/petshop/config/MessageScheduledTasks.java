package com.petshop.config;

import com.petshop.service.MessageSendService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "message.retry", name = "enabled", havingValue = "true", matchIfMissing = true)
public class MessageScheduledTasks {

    private static final Logger logger = LoggerFactory.getLogger(MessageScheduledTasks.class);

    @Autowired
    private MessageSendService messageSendService;

    @Scheduled(fixedRate = 300000)
    public void retryFailedMessages() {
        logger.debug("开始执行消息重试任务");
        try {
            messageSendService.retryFailedMessages();
        } catch (Exception e) {
            logger.error("消息重试任务执行失败: {}", e.getMessage());
        }
    }
}
