package com.petshop.service.impl;

import com.petshop.dto.MessageSendRecordDTO;
import com.petshop.entity.Message;
import com.petshop.entity.MessageSendRecord;
import com.petshop.enums.MessageChannel;
import com.petshop.enums.MessageStatus;
import com.petshop.enums.SendStatus;
import com.petshop.mapper.MessageMapper;
import com.petshop.mapper.MessageSendRecordMapper;
import com.petshop.service.EmailService;
import com.petshop.service.MessageSendService;
import com.petshop.service.SmsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.BeanUtils;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class MessageSendServiceImpl implements MessageSendService {

    private static final Logger logger = LoggerFactory.getLogger(MessageSendServiceImpl.class);
    private static final int MAX_RETRY_COUNT = 3;
    private static final int RETRY_DELAY_MINUTES = 5;

    private final MessageSendRecordMapper sendRecordMapper;
    private final MessageMapper messageMapper;
    private final EmailService emailService;
    private final SmsService smsService;

    public MessageSendServiceImpl(MessageSendRecordMapper sendRecordMapper,
                                   MessageMapper messageMapper,
                                   EmailService emailService,
                                   SmsService smsService) {
        this.sendRecordMapper = sendRecordMapper;
        this.messageMapper = messageMapper;
        this.emailService = emailService;
        this.smsService = smsService;
    }

    @Override
    @Async
    @Transactional(rollbackFor = Exception.class)
    public void sendMessage(Message message) {
        String channel = message.getChannel();
        if (channel == null || channel.isEmpty()) {
            channel = MessageChannel.IN_APP.getCode();
        }

        if (MessageChannel.IN_APP.getCode().equals(channel)) {
            message.setStatusEnum(MessageStatus.SENT);
            messageMapper.updateById(message);
            return;
        }

        sendToChannel(message, channel);
    }

    @Override
    @Async
    @Transactional(rollbackFor = Exception.class)
    public void sendToChannel(Message message, String channel) {
        MessageSendRecord record = MessageSendRecord.builder()
                .messageId(message.getId())
                .channel(channel)
                .status(SendStatus.PENDING.getCode())
                .retryCount(0)
                .maxRetry(MAX_RETRY_COUNT)
                .build();

        try {
            record.setStatusEnum(SendStatus.SENDING);
            sendRecordMapper.insert(record);

            boolean success = false;
            String receiver = getReceiver(message, channel);

            if (receiver == null || receiver.isEmpty()) {
                throw new RuntimeException("接收者信息为空");
            }

            record.setReceiver(receiver);

            if (MessageChannel.EMAIL.getCode().equals(channel)) {
                emailService.sendHtmlEmail(receiver, message.getTitle(), message.getContent());
                success = true;
            } else if (MessageChannel.SMS.getCode().equals(channel)) {
                smsService.sendSms(receiver, message.getContent());
                success = true;
            }

            if (success) {
                record.setStatusEnum(SendStatus.SUCCESS);
                record.setSendTime(LocalDateTime.now());
                record.setDeliveredTime(LocalDateTime.now());
                record.setExternalId(UUID.randomUUID().toString());

                message.setStatusEnum(MessageStatus.SENT);
                messageMapper.updateById(message);
            }

        } catch (Exception e) {
            logger.error("发送消息失败: messageId={}, channel={}, error={}", 
                    message.getId(), channel, e.getMessage());

            record.setStatusEnum(SendStatus.FAILED);
            record.setErrorMsg(e.getMessage());
            record.setRetryCount(record.getRetryCount() + 1);

            if (record.getRetryCount() < MAX_RETRY_COUNT) {
                record.setNextRetryTime(LocalDateTime.now().plusMinutes(RETRY_DELAY_MINUTES));
            }

            message.setStatusEnum(MessageStatus.FAILED);
            message.setRetryCount(message.getRetryCount() + 1);
            messageMapper.updateById(message);
        }

        sendRecordMapper.updateById(record);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void retryFailedMessages() {
        List<MessageSendRecord> failedRecords = sendRecordMapper.findRetryableRecords(LocalDateTime.now());
        
        for (MessageSendRecord record : failedRecords) {
            Message message = messageMapper.selectById(record.getMessageId());
            if (message != null) {
                logger.info("重试发送消息: messageId={}, channel={}, retryCount={}", 
                        message.getId(), record.getChannel(), record.getRetryCount());
                sendToChannel(message, record.getChannel());
            }
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void processCallback(String externalId, String status, String callbackData) {
        MessageSendRecord record = sendRecordMapper.findByExternalId(externalId);
        if (record == null) {
            logger.warn("未找到发送记录: externalId={}", externalId);
            return;
        }

        record.setCallbackData(callbackData);
        
        if ("delivered".equals(status) || "success".equals(status)) {
            record.setStatusEnum(SendStatus.SUCCESS);
            record.setDeliveredTime(LocalDateTime.now());
            
            Message message = messageMapper.selectById(record.getMessageId());
            if (message != null) {
                message.setStatusEnum(MessageStatus.DELIVERED);
                messageMapper.updateById(message);
            }
        } else if ("failed".equals(status)) {
            record.setStatusEnum(SendStatus.FAILED);
        }

        sendRecordMapper.updateById(record);
    }

    @Override
    public List<MessageSendRecordDTO> getSendRecords(Long messageId) {
        List<MessageSendRecord> records = sendRecordMapper.findByMessageId(messageId);
        return records.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public MessageSendRecordDTO getLatestSendRecord(Long messageId, String channel) {
        MessageSendRecord record = sendRecordMapper.findLatestByMessageIdAndChannel(messageId, channel);
        return record != null ? toDTO(record) : null;
    }

    @Override
    public int getSendStats(String status, LocalDateTime startTime, LocalDateTime endTime) {
        return sendRecordMapper.countByStatusAndTimeRange(status, startTime, endTime);
    }

    private String getReceiver(Message message, String channel) {
        // 实际项目中需要从用户服务获取用户的邮箱或手机号
        // 这里返回一个占位符
        if (MessageChannel.EMAIL.getCode().equals(channel)) {
            return "user_" + message.getUserId() + "@example.com";
        } else if (MessageChannel.SMS.getCode().equals(channel)) {
            return "13800138000";
        }
        return null;
    }

    private MessageSendRecordDTO toDTO(MessageSendRecord record) {
        MessageSendRecordDTO dto = new MessageSendRecordDTO();
        BeanUtils.copyProperties(record, dto);
        return dto;
    }
}
