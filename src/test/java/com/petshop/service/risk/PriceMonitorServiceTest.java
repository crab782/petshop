package com.petshop.service.risk;

import com.petshop.entity.risk.RiskPriceBaseline;
import com.petshop.entity.risk.RiskPriceMonitor;
import com.petshop.mapper.risk.PriceBaselineMapper;
import com.petshop.mapper.risk.RiskPriceMonitorMapper;
import com.petshop.service.impl.risk.PriceBaselineServiceImpl;
import com.petshop.service.impl.risk.PriceMonitorServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * 价格监控服务测试
 */
@ExtendWith(MockitoExtension.class)
public class PriceMonitorServiceTest {

    @Mock
    private RiskPriceMonitorMapper priceMonitorMapper;

    @Mock
    private PriceBaselineService priceBaselineService;

    @InjectMocks
    private PriceMonitorServiceImpl priceMonitorService;

    @BeforeEach
    void setUp() {
    }

    @Test
    void testIsTooLowPrice() {
        BigDecimal price = new BigDecimal("500");
        BigDecimal baselinePrice = new BigDecimal("1500");
        BigDecimal threshold = new BigDecimal("50");

        boolean result = priceMonitorService.isTooLowPrice(price, baselinePrice, threshold);

        assertTrue(result, "价格 500 相对于基准价 1500 低于 50% 阈值，应该判定为异常低价");
    }

    @Test
    void testIsNotTooLowPrice() {
        BigDecimal price = new BigDecimal("800");
        BigDecimal baselinePrice = new BigDecimal("1500");
        BigDecimal threshold = new BigDecimal("50");

        boolean result = priceMonitorService.isTooLowPrice(price, baselinePrice, threshold);

        assertFalse(result, "价格 800 相对于基准价 1500 不低于 50% 阈值，不应该判定为异常低价");
    }

    @Test
    void testIsTooHighPrice() {
        BigDecimal price = new BigDecimal("5000");
        BigDecimal baselinePrice = new BigDecimal("1500");
        BigDecimal threshold = new BigDecimal("200");

        boolean result = priceMonitorService.isTooHighPrice(price, baselinePrice, threshold);

        assertTrue(result, "价格 5000 相对于基准价 1500 高于 200% 阈值，应该判定为异常高价");
    }

    @Test
    void testIsFlashSale() {
        BigDecimal price = BigDecimal.ONE;
        String productType = "活体宠物 - 猫";

        boolean result = priceMonitorService.isFlashSale(price, productType);

        assertTrue(result, "1 元活体宠物应该被判定为秒杀");
    }

    @Test
    void testIsNotFlashSale() {
        BigDecimal price = new BigDecimal("100");
        String productType = "活体宠物 - 猫";

        boolean result = priceMonitorService.isFlashSale(price, productType);

        assertFalse(result, "100 元不应该被判定为 1 元秒杀");
    }

    @Test
    void testCalculatePriceDeviation() {
        BigDecimal currentPrice = new BigDecimal("1200");
        BigDecimal baselinePrice = new BigDecimal("1000");

        BigDecimal deviation = priceMonitorService.calculatePriceDeviation(currentPrice, baselinePrice);

        assertEquals(new BigDecimal("20.00"), deviation, "价格偏差率应该是 20%");
    }

    @Test
    void testDetectPrice_FlashSale() {
        Integer productId = 1;
        Integer merchantId = 1;
        String productName = "测试猫咪";
        BigDecimal price = BigDecimal.ONE;
        String productType = "活体宠物 - 猫";

        when(priceBaselineService.getBaselinePrice(productType)).thenReturn(new BigDecimal("1500"));

        Map<String, Object> result = priceMonitorService.detectPrice(
                productId, merchantId, productName, price, productType);

        assertTrue((Boolean) result.get("detected"), "应该检测到异常");
        assertEquals("flash_sale", result.get("abnormalType"), "异常类型应该是 flash_sale");
        assertEquals("critical", result.get("abnormalLevel"), "异常级别应该是 critical");
        assertTrue((Boolean) result.get("shouldBlock"), "应该自动拦截");
    }

    @Test
    void testDetectPrice_TooLow() {
        Integer productId = 2;
        Integer merchantId = 2;
        String productName = "测试商品";
        BigDecimal price = new BigDecimal("300");
        String productType = "活体宠物 - 猫";

        when(priceBaselineService.getBaselinePrice(productType)).thenReturn(new BigDecimal("1500"));

        Map<String, Object> result = priceMonitorService.detectPrice(
                productId, merchantId, productName, price, productType);

        assertTrue((Boolean) result.get("detected"), "应该检测到异常");
        assertEquals("too_low", result.get("abnormalType"), "异常类型应该是 too_low");
    }

    @Test
    void testDetectPrice_Normal() {
        Integer productId = 3;
        Integer merchantId = 3;
        String productName = "正常商品";
        BigDecimal price = new BigDecimal("1400");
        String productType = "活体宠物 - 猫";

        when(priceBaselineService.getBaselinePrice(productType)).thenReturn(new BigDecimal("1500"));

        Map<String, Object> result = priceMonitorService.detectPrice(
                productId, merchantId, productName, price, productType);

        assertFalse((Boolean) result.get("detected"), "不应该检测到异常");
    }
}
