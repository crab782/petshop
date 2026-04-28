package com.petshop.service;

import com.petshop.dto.MessageSendRecordDTO;
import com.petshop.entity.Message;

import java.time.LocalDateTime;
import java.util.List;

public interface MessageSendService {
    void sendMessage(Message message);
    void sendToChannel(Message message, String channel);
    void retryFailedMessages();
    void processCallback(String externalId, String status, String callbackData);
    List<MessageSendRecordDTO> getSendRecords(Long messageId);
    MessageSendRecordDTO getLatestSendRecord(Long messageId, String channel);
    int getSendStats(String status, LocalDateTime startTime, LocalDateTime endTime);
}
