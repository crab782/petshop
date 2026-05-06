package com.petshop.service.impl;

import com.petshop.entity.Message;
import com.petshop.service.impl.MessageSendServiceImpl;


import com.petshop.dto.MessageSendRecordDTO;
import com.petshop.service.MessageSendService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class MessageSendServiceImpl implements MessageSendService {

    @Override
    public void sendMessage(Message message) {
        // TODO: implement
    }

    @Override
    public void sendToChannel(Message message, String channel) {
        // TODO: implement
    }

    @Override
    public void retryFailedMessages() {
        // TODO: implement
    }

    @Override
    public void processCallback(String externalId, String status, String callbackData) {
        // TODO: implement
    }

    @Override
    public List<MessageSendRecordDTO> getSendRecords(Long messageId) {
        return List.of();
    }

    @Override
    public MessageSendRecordDTO getLatestSendRecord(Long messageId, String channel) {
        return null;
    }

    @Override
    public int getSendStats(String status, LocalDateTime startTime, LocalDateTime endTime) {
        return 0;
    }
}
