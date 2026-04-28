package com.petshop.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.MessageDTO;
import com.petshop.dto.MessageStatsDTO;
import com.petshop.dto.SendMessageRequest;
import com.petshop.entity.Message;
import com.petshop.entity.MessageTemplate;
import com.petshop.enums.MessageChannel;
import com.petshop.enums.MessagePriority;
import com.petshop.enums.MessageStatus;
import com.petshop.mapper.MessageMapper;
import com.petshop.mapper.MessageTemplateMapper;
import com.petshop.service.impl.MessageServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MessageServiceTest {

    @Mock
    private MessageMapper messageMapper;

    @Mock
    private MessageTemplateMapper templateMapper;

    @Mock
    private MessageSendService messageSendService;

    @Mock
    private MessagePreferenceService preferenceService;

    @Mock
    private ObjectMapper objectMapper;

    @InjectMocks
    private MessageServiceImpl messageService;

    private Message testMessage;
    private SendMessageRequest testRequest;

    @BeforeEach
    void setUp() {
        testMessage = Message.builder()
                .id(1L)
                .userId(1L)
                .title("测试消息")
                .content("这是一条测试消息")
                .type("system")
                .channel(MessageChannel.IN_APP.getCode())
                .statusEnum(MessageStatus.PENDING)
                .isRead(false)
                .priorityEnum(MessagePriority.NORMAL)
                .retryCount(0)
                .maxRetry(3)
                .build();

        testRequest = SendMessageRequest.builder()
                .userId(1L)
                .title("测试消息")
                .content("这是一条测试消息")
                .type("system")
                .build();
    }

    @Test
    @DisplayName("发送消息 - 成功")
    void testSendMessage_Success() {
        when(messageMapper.insert(any(Message.class))).thenAnswer(invocation -> {
            Message msg = invocation.getArgument(0);
            msg.setId(1L);
            return 1;
        });

        MessageDTO result = messageService.sendMessage(testRequest);

        assertNotNull(result);
        assertEquals("测试消息", result.getTitle());
        assertEquals("system", result.getType());
        verify(messageMapper, times(1)).insert(any(Message.class));
    }

    @Test
    @DisplayName("获取消息详情 - 成功")
    void testGetMessageById_Success() {
        when(messageMapper.selectById(1L)).thenReturn(testMessage);

        MessageDTO result = messageService.getMessageById(1L);

        assertNotNull(result);
        assertEquals("测试消息", result.getTitle());
    }

    @Test
    @DisplayName("获取未读消息数量 - 成功")
    void testGetUnreadCount_Success() {
        when(messageMapper.countUnreadByUserId(1L)).thenReturn(5);

        int count = messageService.getUnreadCount(1L);

        assertEquals(5, count);
    }

    @Test
    @DisplayName("获取未读消息列表 - 成功")
    void testGetUnreadMessages_Success() {
        List<Message> messages = Arrays.asList(testMessage);
        when(messageMapper.findUnreadByUserId(1L)).thenReturn(messages);

        List<MessageDTO> result = messageService.getUnreadMessages(1L);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("测试消息", result.get(0).getTitle());
    }

    @Test
    @DisplayName("标记消息已读 - 成功")
    void testMarkAsRead_Success() {
        when(messageMapper.selectById(1L)).thenReturn(testMessage);
        when(messageMapper.updateById(any(Message.class))).thenReturn(1);

        messageService.markAsRead(1L, 1L);

        assertTrue(testMessage.getIsRead());
        assertEquals(MessageStatus.READ.getCode(), testMessage.getStatus());
        verify(messageMapper, times(1)).updateById(any(Message.class));
    }

    @Test
    @DisplayName("标记全部已读 - 成功")
    void testMarkAllAsRead_Success() {
        when(messageMapper.markAllAsReadByUserId(1L)).thenReturn(3);

        messageService.markAllAsRead(1L);

        verify(messageMapper, times(1)).markAllAsReadByUserId(1L);
    }

    @Test
    @DisplayName("删除消息 - 成功")
    void testDeleteMessage_Success() {
        when(messageMapper.selectById(1L)).thenReturn(testMessage);
        when(messageMapper.deleteById(1L)).thenReturn(1);

        messageService.deleteMessage(1L, 1L);

        verify(messageMapper, times(1)).deleteById(1L);
    }

    @Test
    @DisplayName("获取消息统计 - 成功")
    void testGetMessageStats_Success() {
        when(messageMapper.selectCount(any())).thenReturn(10L);
        when(messageMapper.countUnreadByUserId(1L)).thenReturn(3);
        when(messageMapper.countByUserIdAndStatus(1L, MessageStatus.SENT.getCode())).thenReturn(5);
        when(messageMapper.countByUserIdAndStatus(1L, MessageStatus.FAILED.getCode())).thenReturn(1);

        MessageStatsDTO stats = messageService.getMessageStats(1L);

        assertNotNull(stats);
        assertEquals(10, stats.getTotalMessages());
        assertEquals(3, stats.getUnreadCount());
    }
}
