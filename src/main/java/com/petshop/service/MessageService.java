package com.petshop.service;

import com.petshop.dto.MessageDTO;
import com.petshop.dto.MessageStatsDTO;
import com.petshop.dto.SendMessageRequest;

import java.util.List;

public interface MessageService {
    MessageDTO sendMessage(SendMessageRequest request);
    MessageDTO sendMessageWithTemplate(Long userId, String templateCode, String templateVars, String relatedType, Long relatedId);
    MessageDTO getMessageById(Long id);
    List<MessageDTO> getMessagesByUserId(Long userId, String type, Boolean isRead, Integer priority, int page, int size);
    List<MessageDTO> getUnreadMessages(Long userId);
    int getUnreadCount(Long userId);
    void markAsRead(Long id, Long userId);
    void markAllAsRead(Long userId);
    void markBatchAsRead(List<Long> ids, Long userId);
    void deleteMessage(Long id, Long userId);
    void deleteBatch(List<Long> ids, Long userId);
    MessageStatsDTO getMessageStats(Long userId);
    List<MessageDTO> searchMessages(Long userId, String keyword, int page, int size);
}
