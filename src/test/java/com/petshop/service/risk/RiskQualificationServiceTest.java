package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.BaseTest;
import com.petshop.dto.risk.QualificationAuditDTO;
import com.petshop.dto.risk.QualificationStatisticsDTO;
import com.petshop.entity.risk.RiskQualificationRecord;
import com.petshop.service.impl.risk.RiskQualificationServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import com.petshop.mapper.risk.RiskQualificationRecordMapper;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * 资质风控 Service 单元测试
 *
 * @author Petshop
 * @since 2026-04-26
 */
@DisplayName("资质风控 Service 测试")
class RiskQualificationServiceTest extends BaseTest {

    @Autowired
    private RiskQualificationServiceImpl riskQualificationService;

    @MockBean
    private RiskQualificationRecordMapper riskQualificationRecordMapper;

    private Integer testQualificationId;
    private Integer testAuditorId;
    private String testEntityType;
    private Integer testEntityId;

    @BeforeEach
    void setUp() {
        testQualificationId = 1;
        testAuditorId = 100;
        testEntityType = "merchant";
        testEntityId = 1;
    }

    @Test
    @DisplayName("审核资质 - 通过")
    void testAuditQualification_Approved() {
        // Given
        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);
        record.setStatus("pending");

        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(record);
        when(riskQualificationRecordMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskQualificationService.auditQualification(
                testQualificationId, testAuditorId, "approved", "审核通过");

        // Then
        assertTrue(result);
        verify(riskQualificationRecordMapper, times(1)).updateById(any());
    }

    @Test
    @DisplayName("审核资质 - 拒绝")
    void testAuditQualification_Rejected() {
        // Given
        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);
        record.setStatus("pending");

        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(record);
        when(riskQualificationRecordMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskQualificationService.auditQualification(
                testQualificationId, testAuditorId, "rejected", "资质不符合要求");

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("审核资质 - 记录不存在")
    void testAuditQualification_NotFound() {
        // Given
        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(null);

        // When & Then
        assertThrows(Exception.class, () -> {
            riskQualificationService.auditQualification(
                    testQualificationId, testAuditorId, "approved", "审核通过");
        });
    }

    @Test
    @DisplayName("批量审核资质")
    void testBatchAuditQualifications() {
        // Given
        List<Integer> ids = List.of(1, 2, 3);
        String status = "approved";
        String opinion = "批量审核通过";

        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(1);
        record.setStatus("pending");

        when(riskQualificationRecordMapper.selectById(any())).thenReturn(record);
        when(riskQualificationRecordMapper.updateById(any())).thenReturn(1);

        // When
        int result = riskQualificationService.batchAuditQualifications(ids, testAuditorId, status, opinion);

        // Then
        assertTrue(result > 0);
    }

    @Test
    @DisplayName("获取待审核资质列表")
    void testGetPendingAudits() {
        // Given
        Page<RiskQualificationRecord> mockPage = new Page<>(1, 10);
        when(riskQualificationRecordMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskQualificationRecord> result = riskQualificationService.getPendingAudits(
                new Page<>(1, 10), testEntityType);

        // Then
        assertNotNull(result);
        verify(riskQualificationRecordMapper, times(1)).selectPage(any(), any());
    }

    @Test
    @DisplayName("检查即将到期的资质")
    void testCheckExpiringQualifications() {
        // Given
        int days = 30;
        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);
        record.setExpiryDate(LocalDate.now().plusDays(15));
        record.setStatus("approved");

        when(riskQualificationRecordMapper.selectList(any())).thenReturn(List.of(record));

        // When
        int result = riskQualificationService.checkExpiringQualifications(days);

        // Then
        assertTrue(result >= 0);
    }

    @Test
    @DisplayName("获取即将到期的资质")
    void testGetExpiringQualifications() {
        // Given
        int days = 30;
        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);
        record.setExpiryDate(LocalDate.now().plusDays(15));
        record.setStatus("approved");

        when(riskQualificationRecordMapper.selectList(any())).thenReturn(List.of(record));

        // When
        List<RiskQualificationRecord> result = riskQualificationService.getExpiringQualifications(days);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("虚假资质检测 - 已过期")
    void testDetectFakeQualification_Expired() {
        // Given
        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);
        record.setExpiryDate(LocalDate.now().minusDays(10));

        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(record);

        // When
        QualificationAuditDTO result = riskQualificationService.detectFakeQualification(testQualificationId);

        // Then
        assertNotNull(result);
        assertTrue(result.getIsFake());
        assertEquals("expired", result.getFakeType());
    }

    @Test
    @DisplayName("虚假资质检测 - 正常")
    void testDetectFakeQualification_Normal() {
        // Given
        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);
        record.setExpiryDate(LocalDate.now().plusDays(365));

        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(record);

        // When
        QualificationAuditDTO result = riskQualificationService.detectFakeQualification(testQualificationId);

        // Then
        assertNotNull(result);
        assertFalse(result.getIsFake());
    }

    @Test
    @DisplayName("记录虚假资质")
    void testRecordFakeQualification() {
        // Given
        String fakeType = "forged";
        String detectionMethod = "automatic";
        String evidence = "测试证据";

        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);

        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(record);
        when(riskQualificationRecordMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskQualificationService.recordFakeQualification(
                testQualificationId, fakeType, detectionMethod, evidence);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("处理虚假资质")
    void testHandleFakeQualification() {
        // Given
        Integer id = 1;
        Integer handlerId = 100;
        String penaltyType = "fine";
        java.math.BigDecimal penaltyAmount = new java.math.BigDecimal("1000.00");

        // When
        boolean result = riskQualificationService.handleFakeQualification(
                id, handlerId, penaltyType, penaltyAmount);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("资质统计")
    void testGetQualificationStatistics() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskQualificationRecordMapper.selectList(any())).thenReturn(List.of());

        // When
        QualificationStatisticsDTO result = riskQualificationService.getQualificationStatistics(
                startTime, endTime);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("按实体类型统计")
    void testCountByEntityType() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskQualificationRecordMapper.selectList(any())).thenReturn(List.of());

        // When
        Map<String, Long> result = riskQualificationService.countByEntityType(startTime, endTime);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("按资质类型统计")
    void testCountByQualificationType() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskQualificationRecordMapper.selectList(any())).thenReturn(List.of());

        // When
        Map<String, Long> result = riskQualificationService.countByQualificationType(startTime, endTime);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("按状态统计")
    void testCountByStatus() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskQualificationRecordMapper.selectList(any())).thenReturn(List.of());

        // When
        Map<String, Long> result = riskQualificationService.countByStatus(startTime, endTime);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("验证资质有效性 - 有效")
    void testValidateQualification_Valid() {
        // Given
        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);
        record.setStatus("approved");
        record.setVerified(true);
        record.setExpiryDate(LocalDate.now().plusDays(365));

        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(record);

        // When
        boolean result = riskQualificationService.validateQualification(testQualificationId);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("验证资质有效性 - 已过期")
    void testValidateQualification_Expired() {
        // Given
        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);
        record.setStatus("approved");
        record.setVerified(true);
        record.setExpiryDate(LocalDate.now().minusDays(10));

        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(record);

        // When
        boolean result = riskQualificationService.validateQualification(testQualificationId);

        // Then
        assertFalse(result);
    }

    @Test
    @DisplayName("更新资质状态")
    void testUpdateQualificationStatus() {
        // Given
        String newStatus = "revoked";
        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);

        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(record);
        when(riskQualificationRecordMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskQualificationService.updateQualificationStatus(testQualificationId, newStatus);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("撤销资质")
    void testRevokeQualification() {
        // Given
        String reason = "违规操作";
        Integer operatorId = 100;

        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);

        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(record);
        when(riskQualificationRecordMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskQualificationService.revokeQualification(testQualificationId, reason, operatorId);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("续期资质")
    void testRenewQualification() {
        // Given
        LocalDate newExpiryDate = LocalDate.now().plusYears(1);
        Integer operatorId = 100;

        RiskQualificationRecord record = new RiskQualificationRecord();
        record.setId(testQualificationId);

        when(riskQualificationRecordMapper.selectById(testQualificationId)).thenReturn(record);
        when(riskQualificationRecordMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskQualificationService.renewQualification(
                testQualificationId, newExpiryDate, operatorId);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("导出资质列表")
    void testExportQualifications() {
        // Given
        when(riskQualificationRecordMapper.selectList(any())).thenReturn(List.of());

        // When
        String result = riskQualificationService.exportQualifications();

        // Then
        assertNotNull(result);
        assertTrue(result.contains("ID"));
    }

    @Test
    @DisplayName("获取虚假资质统计")
    void testGetFakeQualificationStatistics() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        // When
        Map<String, Object> result = riskQualificationService.getFakeQualificationStatistics(
                startTime, endTime);

        // Then
        assertNotNull(result);
    }
}
