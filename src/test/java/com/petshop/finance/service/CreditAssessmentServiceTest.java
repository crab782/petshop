package com.petshop.finance.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.finance.entity.CreditAssessment;
import com.petshop.finance.mapper.CreditAssessmentMapper;
import com.petshop.finance.service.impl.CreditAssessmentServiceImpl;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.mapper.ReviewMapper;
import com.petshop.entity.Appointment;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.Review;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("信用评估服务测试")
class CreditAssessmentServiceTest {

    @Mock
    private CreditAssessmentMapper creditAssessmentMapper;

    @Mock
    private AppointmentMapper appointmentMapper;

    @Mock
    private ProductOrderMapper productOrderMapper;

    @Mock
    private ReviewMapper reviewMapper;

    @InjectMocks
    private CreditAssessmentServiceImpl creditAssessmentService;

    private CreditAssessment testAssessment;

    @BeforeEach
    void setUp() {
        testAssessment = createTestAssessment();
    }

    private CreditAssessment createTestAssessment() {
        CreditAssessment assessment = new CreditAssessment();
        assessment.setId(1);
        assessment.setUserId(1);
        assessment.setCreditScore(750);
        assessment.setCreditLevel("A");
        assessment.setRiskLevel("low");
        assessment.setAssessmentData("{\"totalAppointments\":10,\"totalOrders\":5}");
        assessment.setAssessedAt(LocalDateTime.now());
        assessment.setValidUntil(LocalDate.now().plusMonths(6));
        assessment.setCreatedAt(LocalDateTime.now());
        assessment.setUpdatedAt(LocalDateTime.now());
        return assessment;
    }

    @Test
    @DisplayName("执行用户信用评估 - 成功")
    void testAssessUserCredit_Success() {
        when(appointmentMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(10L);
        when(productOrderMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(5L);
        when(reviewMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(3L);
        when(creditAssessmentMapper.insert(any(CreditAssessment.class))).thenAnswer(invocation -> {
            CreditAssessment a = invocation.getArgument(0);
            a.setId(1);
            return 1;
        });

        CreditAssessment result = creditAssessmentService.assessUserCredit(1);

        assertNotNull(result);
        assertNotNull(result.getCreditScore());
        assertTrue(result.getCreditScore() >= 300 && result.getCreditScore() <= 900);
        assertNotNull(result.getCreditLevel());
        assertNotNull(result.getRiskLevel());
        verify(creditAssessmentMapper, times(1)).insert(any(CreditAssessment.class));
    }

    @Test
    @DisplayName("执行商户信用评估 - 成功")
    void testAssessMerchantCredit_Success() {
        when(appointmentMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(20L);
        when(productOrderMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(15L);
        when(reviewMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(
                Arrays.asList(createTestReview(5), createTestReview(4), createTestReview(5)));
        when(creditAssessmentMapper.insert(any(CreditAssessment.class))).thenAnswer(invocation -> {
            CreditAssessment a = invocation.getArgument(0);
            a.setId(1);
            return 1;
        });

        CreditAssessment result = creditAssessmentService.assessMerchantCredit(1);

        assertNotNull(result);
        assertNotNull(result.getCreditScore());
        assertTrue(result.getCreditScore() >= 300 && result.getCreditScore() <= 900);
        assertNotNull(result.getCreditLevel());
        assertNotNull(result.getRiskLevel());
        verify(creditAssessmentMapper, times(1)).insert(any(CreditAssessment.class));
    }

    private Review createTestReview(int rating) {
        Review review = new Review();
        review.setRating(rating);
        return review;
    }

    @Test
    @DisplayName("根据ID查询信用评估记录")
    void testFindById() {
        when(creditAssessmentMapper.selectById(1)).thenReturn(testAssessment);

        CreditAssessment result = creditAssessmentService.findById(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals(750, result.getCreditScore());
    }

    @Test
    @DisplayName("查询用户最新的信用评估记录")
    void testFindLatestByUserId() {
        when(creditAssessmentMapper.selectLatestByUserId(1)).thenReturn(testAssessment);

        CreditAssessment result = creditAssessmentService.findLatestByUserId(1);

        assertNotNull(result);
        assertEquals(1, result.getUserId());
    }

    @Test
    @DisplayName("查询商户最新的信用评估记录")
    void testFindLatestByMerchantId() {
        testAssessment.setUserId(null);
        testAssessment.setMerchantId(1);
        when(creditAssessmentMapper.selectLatestByMerchantId(1)).thenReturn(testAssessment);

        CreditAssessment result = creditAssessmentService.findLatestByMerchantId(1);

        assertNotNull(result);
        assertEquals(1, result.getMerchantId());
    }

    @Test
    @DisplayName("查询用户所有的信用评估记录")
    void testFindAllByUserId() {
        List<CreditAssessment> assessments = Arrays.asList(testAssessment);
        when(creditAssessmentMapper.selectAllByUserId(1)).thenReturn(assessments);

        List<CreditAssessment> result = creditAssessmentService.findAllByUserId(1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("查询商户所有的信用评估记录")
    void testFindAllByMerchantId() {
        testAssessment.setUserId(null);
        testAssessment.setMerchantId(1);
        List<CreditAssessment> assessments = Arrays.asList(testAssessment);
        when(creditAssessmentMapper.selectAllByMerchantId(1)).thenReturn(assessments);

        List<CreditAssessment> result = creditAssessmentService.findAllByMerchantId(1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("根据信用等级查询评估记录")
    void testFindByCreditLevel() {
        List<CreditAssessment> assessments = Arrays.asList(testAssessment);
        when(creditAssessmentMapper.selectByCreditLevel("A")).thenReturn(assessments);

        List<CreditAssessment> result = creditAssessmentService.findByCreditLevel("A");

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("A", result.get(0).getCreditLevel());
    }

    @Test
    @DisplayName("根据风险等级查询评估记录")
    void testFindByRiskLevel() {
        List<CreditAssessment> assessments = Arrays.asList(testAssessment);
        when(creditAssessmentMapper.selectByRiskLevel("low")).thenReturn(assessments);

        List<CreditAssessment> result = creditAssessmentService.findByRiskLevel("low");

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("low", result.get(0).getRiskLevel());
    }

    @Test
    @DisplayName("查询指定时间范围内的评估记录")
    void testFindByTimeRange() {
        List<CreditAssessment> assessments = Arrays.asList(testAssessment);
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();
        when(creditAssessmentMapper.selectByTimeRange(startTime, endTime)).thenReturn(assessments);

        List<CreditAssessment> result = creditAssessmentService.findByTimeRange(startTime, endTime);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("查询信用评分低于指定值的评估记录")
    void testFindByScoreBelow() {
        List<CreditAssessment> assessments = Arrays.asList(testAssessment);
        when(creditAssessmentMapper.selectByScoreBelow(600)).thenReturn(assessments);

        List<CreditAssessment> result = creditAssessmentService.findByScoreBelow(600);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("查询信用评分在指定范围内的评估记录")
    void testFindByScoreRange() {
        List<CreditAssessment> assessments = Arrays.asList(testAssessment);
        when(creditAssessmentMapper.selectByScoreRange(700, 800)).thenReturn(assessments);

        List<CreditAssessment> result = creditAssessmentService.findByScoreRange(700, 800);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("计算用户信用评分")
    void testCalculateCreditScore_User() {
        when(appointmentMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(10L);
        when(productOrderMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(5L);
        when(reviewMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(3L);

        int score = creditAssessmentService.calculateCreditScore(1, null);

        assertTrue(score >= 300 && score <= 900);
    }

    @Test
    @DisplayName("计算商户信用评分")
    void testCalculateCreditScore_Merchant() {
        when(appointmentMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(20L);
        when(productOrderMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(15L);
        when(reviewMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(
                Arrays.asList(createTestReview(5), createTestReview(4)));

        int score = creditAssessmentService.calculateCreditScore(null, 1);

        assertTrue(score >= 300 && score <= 900);
    }

    @Test
    @DisplayName("根据信用评分评定信用等级 - AAA")
    void testDetermineCreditLevel_AAA() {
        String level = creditAssessmentService.determineCreditLevel(850);
        assertEquals("AAA", level);
    }

    @Test
    @DisplayName("根据信用评分评定信用等级 - AA")
    void testDetermineCreditLevel_AA() {
        String level = creditAssessmentService.determineCreditLevel(820);
        assertEquals("AA", level);
    }

    @Test
    @DisplayName("根据信用评分评定信用等级 - A")
    void testDetermineCreditLevel_A() {
        String level = creditAssessmentService.determineCreditLevel(760);
        assertEquals("A", level);
    }

    @Test
    @DisplayName("根据信用评分评定信用等级 - BBB")
    void testDetermineCreditLevel_BBB() {
        String level = creditAssessmentService.determineCreditLevel(720);
        assertEquals("BBB", level);
    }

    @Test
    @DisplayName("根据信用评分评定信用等级 - BB")
    void testDetermineCreditLevel_BB() {
        String level = creditAssessmentService.determineCreditLevel(670);
        assertEquals("BB", level);
    }

    @Test
    @DisplayName("根据信用评分评定信用等级 - B")
    void testDetermineCreditLevel_B() {
        String level = creditAssessmentService.determineCreditLevel(620);
        assertEquals("B", level);
    }

    @Test
    @DisplayName("根据信用评分评定信用等级 - CCC")
    void testDetermineCreditLevel_CCC() {
        String level = creditAssessmentService.determineCreditLevel(570);
        assertEquals("CCC", level);
    }

    @Test
    @DisplayName("根据信用评分评定信用等级 - CC")
    void testDetermineCreditLevel_CC() {
        String level = creditAssessmentService.determineCreditLevel(520);
        assertEquals("CC", level);
    }

    @Test
    @DisplayName("根据信用评分评定信用等级 - C")
    void testDetermineCreditLevel_C() {
        String level = creditAssessmentService.determineCreditLevel(470);
        assertEquals("C", level);
    }

    @Test
    @DisplayName("根据信用评分评定信用等级 - D")
    void testDetermineCreditLevel_D() {
        String level = creditAssessmentService.determineCreditLevel(400);
        assertEquals("D", level);
    }

    @Test
    @DisplayName("根据信用评分评定风险等级 - low")
    void testDetermineRiskLevel_Low() {
        String risk = creditAssessmentService.determineRiskLevel(750);
        assertEquals("low", risk);
    }

    @Test
    @DisplayName("根据信用评分评定风险等级 - medium")
    void testDetermineRiskLevel_Medium() {
        String risk = creditAssessmentService.determineRiskLevel(650);
        assertEquals("medium", risk);
    }

    @Test
    @DisplayName("根据信用评分评定风险等级 - high")
    void testDetermineRiskLevel_High() {
        String risk = creditAssessmentService.determineRiskLevel(550);
        assertEquals("high", risk);
    }

    @Test
    @DisplayName("根据信用评分评定风险等级 - very_high")
    void testDetermineRiskLevel_VeryHigh() {
        String risk = creditAssessmentService.determineRiskLevel(450);
        assertEquals("very_high", risk);
    }

    @Test
    @DisplayName("获取信用评估统计数据")
    void testGetCreditStatistics() {
        when(creditAssessmentMapper.countByCreditLevel(anyString())).thenReturn(10);
        when(creditAssessmentMapper.countByRiskLevel(anyString())).thenReturn(5);
        when(creditAssessmentMapper.selectList(null)).thenReturn(Arrays.asList(testAssessment));

        Map<String, Object> result = creditAssessmentService.getCreditStatistics();

        assertNotNull(result);
        assertNotNull(result.get("levelCounts"));
        assertNotNull(result.get("riskCounts"));
        assertNotNull(result.get("averageScore"));
        assertNotNull(result.get("totalAssessments"));
    }

    @Test
    @DisplayName("统计指定信用等级的数量")
    void testCountByCreditLevel() {
        when(creditAssessmentMapper.countByCreditLevel("A")).thenReturn(15);

        int result = creditAssessmentService.countByCreditLevel("A");

        assertEquals(15, result);
    }

    @Test
    @DisplayName("统计指定风险等级的数量")
    void testCountByRiskLevel() {
        when(creditAssessmentMapper.countByRiskLevel("low")).thenReturn(20);

        int result = creditAssessmentService.countByRiskLevel("low");

        assertEquals(20, result);
    }

    @Test
    @DisplayName("删除信用评估记录")
    void testDelete() {
        doNothing().when(creditAssessmentMapper).deleteById(1);

        assertDoesNotThrow(() -> creditAssessmentService.delete(1));
        verify(creditAssessmentMapper, times(1)).deleteById(1);
    }

    @Test
    @DisplayName("检查信用评估是否有效 - 有效")
    void testIsAssessmentValid_Valid() {
        testAssessment.setValidUntil(LocalDate.now().plusMonths(1));

        boolean result = creditAssessmentService.isAssessmentValid(testAssessment);

        assertTrue(result);
    }

    @Test
    @DisplayName("检查信用评估是否有效 - 已过期")
    void testIsAssessmentValid_Expired() {
        testAssessment.setValidUntil(LocalDate.now().minusDays(1));

        boolean result = creditAssessmentService.isAssessmentValid(testAssessment);

        assertFalse(result);
    }

    @Test
    @DisplayName("检查信用评估是否有效 - 为空")
    void testIsAssessmentValid_Null() {
        boolean result = creditAssessmentService.isAssessmentValid(null);

        assertFalse(result);
    }

    @Test
    @DisplayName("检查信用评估是否有效 - 有效期为空")
    void testIsAssessmentValid_ValidUntilNull() {
        testAssessment.setValidUntil(null);

        boolean result = creditAssessmentService.isAssessmentValid(testAssessment);

        assertFalse(result);
    }

    @Test
    @DisplayName("信用评分边界测试 - 最小值")
    void testCreditScoreBoundary_Min() {
        when(appointmentMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(0L);
        when(productOrderMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(0L);
        when(reviewMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(0L);

        int score = creditAssessmentService.calculateCreditScore(1, null);

        assertTrue(score >= 300);
    }

    @Test
    @DisplayName("信用评分边界测试 - 最大值")
    void testCreditScoreBoundary_Max() {
        when(appointmentMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(1000L);
        when(productOrderMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(1000L);
        when(reviewMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(1000L);

        int score = creditAssessmentService.calculateCreditScore(1, null);

        assertTrue(score <= 900);
    }

    @Test
    @DisplayName("信用评估数据包含完整信息")
    void testAssessmentDataContainsCompleteInfo() {
        when(appointmentMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(10L);
        when(productOrderMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(5L);
        when(reviewMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(3L);
        when(creditAssessmentMapper.insert(any(CreditAssessment.class))).thenAnswer(invocation -> {
            CreditAssessment a = invocation.getArgument(0);
            a.setId(1);
            return 1;
        });

        CreditAssessment result = creditAssessmentService.assessUserCredit(1);

        assertNotNull(result.getAssessmentData());
        assertTrue(result.getAssessmentData().contains("totalAppointments"));
        assertTrue(result.getAssessmentData().contains("totalOrders"));
    }

    @Test
    @DisplayName("商户信用评估包含评价信息")
    void testMerchantAssessmentContainsReviewInfo() {
        when(appointmentMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(20L);
        when(productOrderMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(15L);
        when(reviewMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(
                Arrays.asList(createTestReview(5), createTestReview(4)));
        when(creditAssessmentMapper.insert(any(CreditAssessment.class))).thenAnswer(invocation -> {
            CreditAssessment a = invocation.getArgument(0);
            a.setId(1);
            return 1;
        });

        CreditAssessment result = creditAssessmentService.assessMerchantCredit(1);

        assertNotNull(result.getAssessmentData());
        assertTrue(result.getAssessmentData().contains("totalAppointments"));
        assertTrue(result.getAssessmentData().contains("totalReviews"));
    }

    @Test
    @DisplayName("信用评估有效期验证")
    void testAssessmentValidity() {
        when(appointmentMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(10L);
        when(productOrderMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(5L);
        when(reviewMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(3L);
        when(creditAssessmentMapper.insert(any(CreditAssessment.class))).thenAnswer(invocation -> {
            CreditAssessment a = invocation.getArgument(0);
            a.setId(1);
            return 1;
        });

        CreditAssessment result = creditAssessmentService.assessUserCredit(1);

        assertNotNull(result.getValidUntil());
        assertTrue(result.getValidUntil().isAfter(LocalDate.now()));
    }
}
