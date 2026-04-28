package com.petshop.config;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Message;
import com.petshop.entity.MessageSendRecord;
import com.petshop.enums.MessageStatus;
import com.petshop.mapper.MessageMapper;
import com.petshop.mapper.MessageSendRecordMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@ConditionalOnProperty(prefix = "message.cleanup", name = "enabled", havingValue = "true", matchIfMissing = true)
public class MessageCleanupTask {

    private static final Logger logger = LoggerFactory.getLogger(MessageCleanupTask.class);

    @Autowired
    private MessageMapper messageMapper;

    @Autowired
    private MessageSendRecordMapper sendRecordMapper;

    @Autowired
    private MessageConfig messageConfig;

    @Scheduled(cron = "${message.cleanup.cron:0 0 2 * * ?}")
    public void cleanupOldMessages() {
        logger.info("开始执行消息清理任务");
        
        try {
            int retentionDays = messageConfig.getCleanup().getRetentionDays();
            LocalDateTime cutoffDate = LocalDateTime.now().minusDays(retentionDays);

            LambdaQueryWrapper<Message> messageWrapper = new LambdaQueryWrapper<Message>()
                    .lt(Message::getCreatedAt, cutoffDate)
                    .eq(Message::getIsRead, true);

            int deletedMessages = messageMapper.delete(messageWrapper);
            logger.info("清理了 {} 条过期消息", deletedMessages);

            LambdaQueryWrapper<MessageSendRecord> recordWrapper = new LambdaQueryWrapper<MessageSendRecord>()
                    .lt(MessageSendRecord::getCreatedAt, cutoffDate);

            int deletedRecords = sendRecordMapper.delete(recordWrapper);
            logger.info("清理了 {} 条过期发送记录", deletedRecords);

        } catch (Exception e) {
            logger.error("消息清理任务执行失败: {}", e.getMessage());
        }
    }
}
