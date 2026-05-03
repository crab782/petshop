package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.MessageDTO;
import com.petshop.dto.MessageStatsDTO;
import com.petshop.dto.MessageTemplateDTO;
import com.petshop.dto.SendMessageRequest;
import com.petshop.entity.Message;
import com.petshop.entity.MessageTemplate;
import com.petshop.enums.MessageChannel;
import com.petshop.enums.MessagePriority;
import com.petshop.enums.MessageStatus;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.MessageMapper;
import com.petshop.mapper.MessageTemplateMapper;
import com.petshop.service.MessagePreferenceService;
import com.petshop.service.MessageSendService;
import com.petshop.service.MessageService;
import org.springframework.beans.BeanUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class MessageServiceImpl implements MessageService {

    private final MessageMapper messageMapper;
    private final MessageTemplateMapper templateMapper;
    private final MessageSendService messageSendService;
    private final MessagePreferenceService preferenceService;
    private final ObjectMapper objectMapper;

    public MessageServiceImpl(MessageMapper messageMapper,
                              MessageTemplateMapper templateMapper,
                              MessageSendService messageSendService,
                              MessagePreferenceService preferenceService,
                              ObjectMapper objectMapper) {
        this.messageMapper = messageMapper;
        this.templateMapper = templateMapper;
        this.messageSendService = messageSendService;
        this.preferenceService = preferenceService;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MessageDTO sendMessage(SendMessageRequest request) {
        Message message = new Message();
        BeanUtils.copyProperties(request, message);
        message.setStatusEnum(MessageStatus.PENDING);
        message.setIsRead(false);
        message.setRetryCount(0);
        message.setMaxRetry(3);
        
        if (request.getPriority() == null) {
            message.setPriorityEnum(MessagePriority.NORMAL);
        }
        if (request.getType() == null) {
            message.setType("system");
        }
        if (request.getChannel() == null) {
            message.setChannel(MessageChannel.IN_APP.getCode());
        }

        messageMapper.insert(message);

        if (!MessageChannel.IN_APP.getCode().equals(message.getChannel())) {
            messageSendService.sendMessage(message);
        }

        return toDTO(message);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MessageDTO sendMessageWithTemplate(Long userId, String templateCode, String templateVars, 
                                               String relatedType, Long relatedId) {
        MessageTemplate template = templateMapper.findByCode(templateCode);
        if (template == null) {
            throw new BusinessException("消息模板不存在: " + templateCode);
        }

        Map<String, String> variables = new HashMap<>();
        if (templateVars != null && !templateVars.isEmpty()) {
            try {
                variables = objectMapper.readValue(templateVars, new TypeReference<Map<String, String>>() {});
            } catch (JsonProcessingException e) {
                throw new BusinessException("模板变量格式错误");
            }
        }

        String title = renderTemplate(template.getTitle(), variables);
        String content = renderTemplate(template.getContent(), variables);

        Message message = Message.builder()
                .userId(userId)
                .title(title)
                .content(content)
                .type(template.getType())
                .channel(MessageChannel.IN_APP.getCode())
                .status(MessageStatus.PENDING.getCode())
                .isRead(false)
                .priority(MessagePriority.NORMAL.getLevel())
                .templateId(template.getId())
                .templateVars(templateVars)
                .relatedType(relatedType)
                .relatedId(relatedId)
                .retryCount(0)
                .maxRetry(3)
                .build();

        messageMapper.insert(message);

        String channels = template.getChannels();
        if (channels != null && !channels.isEmpty()) {
            try {
                List<String> channelList = objectMapper.readValue(channels, new TypeReference<List<String>>() {});
                for (String channel : channelList) {
                    if (!MessageChannel.IN_APP.getCode().equals(channel) && 
                        preferenceService.isChannelEnabled(userId, channel)) {
                        messageSendService.sendToChannel(message, channel);
                    }
                }
            } catch (JsonProcessingException e) {
                // ignore
            }
        }

        return toDTO(message);
    }

    @Override
    public MessageDTO getMessageById(Long id) {
        Message message = messageMapper.selectById(id);
        if (message == null) {
            throw new BusinessException("消息不存在");
        }
        return toDTO(message);
    }

    @Override
    public List<MessageDTO> getMessagesByUserId(Long userId, String type, Boolean isRead, 
                                                  Integer priority, int page, int size) {
        int offset = page * size;
        List<Message> messages = messageMapper.findByConditions(userId, type, isRead, priority, offset, size);
        return messages.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public List<MessageDTO> getUnreadMessages(Long userId) {
        List<Message> messages = messageMapper.findUnreadByUserId(userId);
        return messages.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public int getUnreadCount(Long userId) {
        return messageMapper.countUnreadByUserId(userId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void markAsRead(Long id, Long userId) {
        Message message = messageMapper.selectById(id);
        if (message == null) {
            throw new BusinessException("消息不存在");
        }
        if (!message.getUserId().equals(userId)) {
            throw new BusinessException("无权操作此消息");
        }
        message.setIsRead(true);
        message.setStatusEnum(MessageStatus.READ);
        messageMapper.updateById(message);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void markAllAsRead(Long userId) {
        messageMapper.markAllAsReadByUserId(userId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void markBatchAsRead(List<Long> ids, Long userId) {
        if (ids != null && !ids.isEmpty()) {
            messageMapper.markAsReadByIds(ids, userId);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteMessage(Long id, Long userId) {
        Message message = messageMapper.selectById(id);
        if (message == null) {
            throw new BusinessException("消息不存在");
        }
        if (!message.getUserId().equals(userId)) {
            throw new BusinessException("无权操作此消息");
        }
        messageMapper.deleteById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteBatch(List<Long> ids, Long userId) {
        if (ids != null && !ids.isEmpty()) {
            messageMapper.deleteByIds(ids, userId);
        }
    }

    @Override
    public MessageStatsDTO getMessageStats(Long userId) {
        long totalMessages = messageMapper.selectCount(
            new LambdaQueryWrapper<Message>().eq(Message::getUserId, userId));
        long unreadCount = messageMapper.countUnreadByUserId(userId);
        long readCount = totalMessages - unreadCount;
        long sentCount = messageMapper.countByUserIdAndStatus(userId, MessageStatus.SENT.getCode());
        long failedCount = messageMapper.countByUserIdAndStatus(userId, MessageStatus.FAILED.getCode());

        List<MessageStatsDTO.TypeStats> typeStats = new ArrayList<>();
        for (com.petshop.enums.MessageType type : com.petshop.enums.MessageType.values()) {
            long count = messageMapper.selectCount(
                new LambdaQueryWrapper<Message>()
                    .eq(Message::getUserId, userId)
                    .eq(Message::getType, type.getCode()));
            if (count > 0) {
                typeStats.add(MessageStatsDTO.TypeStats.builder()
                    .type(type.getCode())
                    .count(count)
                    .build());
            }
        }

        return MessageStatsDTO.builder()
                .totalMessages(totalMessages)
                .unreadCount(unreadCount)
                .readCount(readCount)
                .sentCount(sentCount)
                .failedCount(failedCount)
                .typeStats(typeStats)
                .build();
    }

    @Override
    public List<MessageDTO> searchMessages(Long userId, String keyword, int page, int size) {
        LambdaQueryWrapper<Message> wrapper = new LambdaQueryWrapper<Message>()
                .eq(Message::getUserId, userId)
                .and(w -> w.like(Message::getTitle, keyword)
                        .or()
                        .like(Message::getContent, keyword))
                .orderByDesc(Message::getCreatedAt);
        
        List<Message> messages = messageMapper.selectList(wrapper);
        return messages.stream()
                .skip(page * size)
                .limit(size)
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private String renderTemplate(String template, Map<String, String> variables) {
        if (template == null || variables == null) {
            return template;
        }
        String result = template;
        for (Map.Entry<String, String> entry : variables.entrySet()) {
            result = result.replace("{" + entry.getKey() + "}", entry.getValue());
        }
        return result;
    }

    private MessageDTO toDTO(Message message) {
        MessageDTO dto = new MessageDTO();
        BeanUtils.copyProperties(message, dto);
        return dto;
    }
}
