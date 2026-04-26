package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.BaseTest;
import com.petshop.dto.risk.SecurityStatisticsDTO;
import com.petshop.entity.risk.RiskSecurityEvent;
import com.petshop.service.impl.risk.RiskSecurityEventServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import com.petshop.mapper.risk.RiskSecurityEventMapper;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * 安全风控 Service 单元测试
 *
 * @author Petshop
 * @since 2026-04-26
 */
@DisplayName("安全风控 Service 测试")
class RiskSecurityServiceTest extends BaseTest {

    @Autowired
    private RiskSecurityEventServiceImpl riskSecurityService;

    @MockBean
    private RiskSecurityEventMapper riskSecurityEventMapper;

    private Integer testUserId;
    private String testIpAddress;
    private String testUserAgent;

    @BeforeEach
    void setUp() {
        testUserId = 1;
        testIpAddress = "192.168.1.100";
        testUserAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)";
    }

    @Test
    @DisplayName("记录安全事件")
    void testRecordSecurityEvent() {
        // Given
        String eventType = "login_fail";
        String level = "low";
        String description = "登录失败";

        when(riskSecurityEventMapper.insert(any())).thenReturn(1);

        // When
        boolean result = riskSecurityService.recordSecurityEvent(
                eventType, level, description, testIpAddress, testUserId);

        // Then
        assertTrue(result);
        verify(riskSecurityEventMapper, times(1)).insert(any());
    }

    @Test
    @DisplayName("检查登录安全 - 正常登录")
    void testCheckLoginSecurity_Normal() {
        // Given
        when(riskSecurityEventMapper.selectCount(any())).thenReturn(0L);

        // When
        boolean result = riskSecurityService.checkLoginSecurity(
                testUserId, testIpAddress, testUserAgent);

        // Then
        assertTrue(result, "正常登录应该通过安全检查");
    }

    @Test
    @DisplayName("检查登录安全 - IP 在黑名单")
    void testCheckLoginSecurity_IPBlacklisted() {
        // Given
        String blacklistedIP = "192.168.1.200";
        
        // 添加到黑名单
        riskSecurityService.addToIPBlacklist(blacklistedIP, "测试黑名单", 60);

        // When
        boolean result = riskSecurityService.checkLoginSecurity(
                testUserId, blacklistedIP, testUserAgent);

        // Then
        assertFalse(result, "黑名单 IP 应该被拒绝");
    }

    @Test
    @DisplayName("检查登录安全 - 暴力破解")
    void testCheckLoginSecurity_BruteForce() {
        // Given
        when(riskSecurityEventMapper.selectCount(any())).thenReturn(10L);

        // When
        boolean result = riskSecurityService.checkLoginSecurity(
                testUserId, testIpAddress, testUserAgent);

        // Then
        assertFalse(result, "检测到暴力破解应该拒绝登录");
    }

    @Test
    @DisplayName("记录登录尝试 - 成功")
    void testLogLoginAttempt_Success() {
        // Given & When
        boolean result = riskSecurityService.logLoginAttempt(
                testUserId, testIpAddress, true, testUserAgent);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("记录登录尝试 - 失败")
    void testLogLoginAttempt_Fail() {
        // Given
        when(riskSecurityEventMapper.insert(any())).thenReturn(1);

        // When
        boolean result = riskSecurityService.logLoginAttempt(
                testUserId, testIpAddress, false, testUserAgent);

        // Then
        assertTrue(result);
        verify(riskSecurityEventMapper, times(1)).insert(any());
    }

    @Test
    @DisplayName("检测暴力破解 - 未达到阈值")
    void testDetectBruteForce_BelowThreshold() {
        // Given
        when(riskSecurityEventMapper.selectCount(any())).thenReturn(2L);

        // When
        boolean result = riskSecurityService.detectBruteForce(testUserId, 30, 5);

        // Then
        assertFalse(result, "登录失败次数未达到阈值，不应判定为暴力破解");
    }

    @Test
    @DisplayName("检测暴力破解 - 达到阈值")
    void testDetectBruteForce_AboveThreshold() {
        // Given
        when(riskSecurityEventMapper.selectCount(any())).thenReturn(6L);

        // When
        boolean result = riskSecurityService.detectBruteForce(testUserId, 30, 5);

        // Then
        assertTrue(result, "登录失败次数达到阈值，应判定为暴力破解");
    }

    @Test
    @DisplayName("检测并阻止攻击")
    void testDetectAndBlockAttack() {
        // Given
        String attackType = "SQL_INJECTION";
        when(riskSecurityEventMapper.insert(any())).thenReturn(1);

        // When
        boolean result = riskSecurityService.detectAndBlockAttack(testIpAddress, attackType);

        // Then
        assertTrue(result);
        verify(riskSecurityEventMapper, times(1)).insert(any());
    }

    @Test
    @DisplayName("获取安全事件列表")
    void testGetSecurityEvents() {
        // Given
        Page<RiskSecurityEvent> mockPage = new Page<>(1, 10);
        when(riskSecurityEventMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskSecurityEvent> result = riskSecurityService.getSecurityEvents(
                new Page<>(1, 10), null, null, null, null);

        // Then
        assertNotNull(result);
        verify(riskSecurityEventMapper, times(1)).selectPage(any(), any());
    }

    @Test
    @DisplayName("获取安全事件列表 - 按类型筛选")
    void testGetSecurityEvents_ByEventType() {
        // Given
        String eventType = "login_fail";
        Page<RiskSecurityEvent> mockPage = new Page<>(1, 10);
        when(riskSecurityEventMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskSecurityEvent> result = riskSecurityService.getSecurityEvents(
                new Page<>(1, 10), eventType, null, null, null);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("获取安全事件列表 - 按等级筛选")
    void testGetSecurityEvents_ByLevel() {
        // Given
        String level = "high";
        Page<RiskSecurityEvent> mockPage = new Page<>(1, 10);
        when(riskSecurityEventMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskSecurityEvent> result = riskSecurityService.getSecurityEvents(
                new Page<>(1, 10), null, level, null, null);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("获取安全事件列表 - 按时间范围筛选")
    void testGetSecurityEvents_ByTimeRange() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(7);
        LocalDateTime endTime = LocalDateTime.now();
        Page<RiskSecurityEvent> mockPage = new Page<>(1, 10);
        when(riskSecurityEventMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskSecurityEvent> result = riskSecurityService.getSecurityEvents(
                new Page<>(1, 10), null, null, startTime, endTime);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("处理安全事件")
    void testHandleSecurityEvent() {
        // Given
        Integer eventId = 1;
        Integer handlerId = 100;
        String status = "handled";

        RiskSecurityEvent event = new RiskSecurityEvent();
        event.setId(eventId);
        event.setStatus("pending");

        when(riskSecurityEventMapper.selectById(eventId)).thenReturn(event);
        when(riskSecurityEventMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskSecurityService.handleSecurityEvent(eventId, handlerId, status);

        // Then
        assertTrue(result);
        verify(riskSecurityEventMapper, times(1)).updateById(any());
    }

    @Test
    @DisplayName("处理安全事件 - 事件不存在")
    void testHandleSecurityEvent_NotFound() {
        // Given
        Integer eventId = 999;
        Integer handlerId = 100;
        String status = "handled";

        when(riskSecurityEventMapper.selectById(eventId)).thenReturn(null);

        // When & Then
        assertThrows(Exception.class, () -> {
            riskSecurityService.handleSecurityEvent(eventId, handlerId, status);
        });
    }

    @Test
    @DisplayName("获取安全统计")
    void testGetSecurityStatistics() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        // When
        SecurityStatisticsDTO result = riskSecurityService.getSecurityStatistics(startTime, endTime);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("获取攻击记录统计")
    void testGetAttackStatistics() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskSecurityEventMapper.selectList(any())).thenReturn(List.of());

        // When
        Map<String, Object> result = riskSecurityService.getAttackStatistics(startTime, endTime);

        // Then
        assertNotNull(result);
        assertNotNull(result.get("total"));
    }

    @Test
    @DisplayName("添加到 IP 黑名单")
    void testAddToIPBlacklist() {
        // Given
        String ipAddress = "192.168.1.150";
        String reason = "测试黑名单";
        int durationMinutes = 60;

        // When
        riskSecurityService.addToIPBlacklist(ipAddress, reason, durationMinutes);

        // Then
        // 验证方法调用成功（不抛异常）
        assertTrue(true);
    }

    @Test
    @DisplayName("检查 IP 是否在黑名单 - 不在黑名单")
    void testIsIPBlacklisted_NotInBlacklist() {
        // Given
        String ipAddress = "192.168.1.160";

        // When
        boolean result = riskSecurityService.isIPBlacklisted(ipAddress);

        // Then
        assertFalse(result);
    }

    @Test
    @DisplayName("检查 IP 是否在黑名单 - 在黑名单")
    void testIsIPBlacklisted_InBlacklist() {
        // Given
        String ipAddress = "192.168.1.170";
        
        // 添加到黑名单
        riskSecurityService.addToIPBlacklist(ipAddress, "测试", 60);

        // When
        boolean result = riskSecurityService.isIPBlacklisted(ipAddress);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("记录安全事件 - 空描述")
    void testRecordSecurityEvent_EmptyDescription() {
        // Given
        String eventType = "test_event";
        String level = "low";
        String description = "";

        when(riskSecurityEventMapper.insert(any())).thenReturn(1);

        // When & Then
        assertDoesNotThrow(() -> {
            riskSecurityService.recordSecurityEvent(eventType, level, description, testIpAddress, testUserId);
        });
    }

    @Test
    @DisplayName("检测暴力破解 - 空用户 ID")
    void testDetectBruteForce_NullUserId() {
        // Given & When & Then
        assertDoesNotThrow(() -> {
            riskSecurityService.detectBruteForce(null, 30, 5);
        });
    }

    @Test
    @DisplayName("处理安全事件 - 状态更新")
    void testHandleSecurityEvent_StatusUpdate() {
        // Given
        Integer eventId = 2;
        Integer handlerId = 100;
        String status = "ignored";

        RiskSecurityEvent event = new RiskSecurityEvent();
        event.setId(eventId);
        event.setStatus("pending");

        when(riskSecurityEventMapper.selectById(eventId)).thenReturn(event);
        when(riskSecurityEventMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskSecurityService.handleSecurityEvent(eventId, handlerId, status);

        // Then
        assertTrue(result);
        assertEquals(status, event.getStatus());
    }

    @Test
    @DisplayName("安全事件类型 - 登录失败")
    void testSecurityEventType_LoginFail() {
        // Given
        String eventType = "login_fail";
        when(riskSecurityEventMapper.insert(any())).thenReturn(1);

        // When
        boolean result = riskSecurityService.recordSecurityEvent(
                eventType, "low", "登录失败", testIpAddress, testUserId);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("安全事件类型 - SQL 注入攻击")
    void testSecurityEventType_SQLInjection() {
        // Given
        String eventType = "SQL_INJECTION";
        when(riskSecurityEventMapper.insert(any())).thenReturn(1);

        // When
        boolean result = riskSecurityService.recordSecurityEvent(
                eventType, "high", "检测到 SQL 注入攻击", testIpAddress, testUserId);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("安全事件类型 - XSS 攻击")
    void testSecurityEventType_XSSAttack() {
        // Given
        String eventType = "XSS_ATTACK";
        when(riskSecurityEventMapper.insert(any())).thenReturn(1);

        // When
        boolean result = riskSecurityService.recordSecurityEvent(
                eventType, "high", "检测到 XSS 攻击", testIpAddress, testUserId);

        // Then
        assertTrue(result);
    }
}
