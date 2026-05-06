package com.petshop.service.impl;

import com.petshop.service.impl.MessageServiceImpl;


import com.petshop.dto.MessageDTO;
import com.petshop.dto.MessageStatsDTO;
import com.petshop.dto.SendMessageRequest;
import com.petshop.service.MessageService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MessageServiceImpl implements MessageService {

    @Override
    public MessageDTO sendMessage(SendMessageRequest request) {
        return null;
    }

    @Override
    public MessageDTO sendMessageWithTemplate(Long userId, String templateCode, String templateVars, String relatedType, Long relatedId) {
        return null;
    }

    @Override
    public MessageDTO getMessageById(Long id) {
        return null;
    }

    @Override
    public List<MessageDTO> getMessagesByUserId(Long userId, String type, Boolean isRead, Integer priority, int page, int size) {
        return List.of();
    }

    @Override
    public List<MessageDTO> getUnreadMessages(Long userId) {
        return List.of();
    }

    @Override
    public int getUnreadCount(Long userId) {
        return 0;
    }

    @Override
    public void markAsRead(Long id, Long userId) {
        // TODO: implement
    }

    @Override
    public void markAllAsRead(Long userId) {
        // TODO: implement
    }

    @Override
    public void markBatchAsRead(List<Long> ids, Long userId) {
        // TODO: implement
    }

    @Override
    public void deleteMessage(Long id, Long userId) {
        // TODO: implement
    }

    @Override
    public void deleteBatch(List<Long> ids, Long userId) {
        // TODO: implement
    }

    @Override
    public MessageStatsDTO getMessageStats(Long userId) {
        return null;
    }

    @Override
    public List<MessageDTO> searchMessages(Long userId, String keyword, int page, int size) {
        return List.of();
    }
}
