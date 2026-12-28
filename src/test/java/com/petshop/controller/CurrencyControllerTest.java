package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.CurrencyConvertRequest;
import com.petshop.dto.ExchangeRateUpdateRequest;
import com.petshop.entity.CurrencyConfig;
import com.petshop.service.currency.CurrencyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("CurrencyController 单元测试")
class CurrencyControllerTest {

    @Mock
    private CurrencyService currencyService;

    private CurrencyController controller;

    @BeforeEach
    void setUp() {
        controller = new CurrencyController(currencyService);
    }

    private CurrencyConfig config(String code, String name, String symbol) {
        CurrencyConfig config = new CurrencyConfig();
        config.setCurrencyCode(code);
        config.setCurrencyName(name);
        config.setCurrencySymbol(symbol);
        return config;
    }

    @Nested
    @DisplayName("汇率更新接口")
    class UpdateRateTests {

        @Test
        @DisplayName("未传 rateSource 时默认 MANUAL，成功返回 200 与 data=true")
        void updateRateDefaultsToManual() {
            // Arrange
            when(currencyService.updateRate(eq("USD"), eq("CNY"), any(BigDecimal.class), eq("MANUAL")))
                    .thenReturn(true);
            ExchangeRateUpdateRequest request = new ExchangeRateUpdateRequest();
            request.setFromCurrency("USD");
            request.setToCurrency("CNY");
            request.setRate(new BigDecimal("7.2"));

            // Act
            ApiResponse<Boolean> response = controller.updateExchangeRate(request);

            // Assert
            ArgumentCaptor<String> sourceCaptor = ArgumentCaptor.forClass(String.class);
            verify(currencyService).updateRate(eq("USD"), eq("CNY"), any(BigDecimal.class), sourceCaptor.capture());
            assertThat(sourceCaptor.getValue()).isEqualTo("MANUAL");
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getMessage()).isEqualTo("汇率更新成功");
            assertThat(response.getData()).isTrue();
        }

        @Test
        @DisplayName("服务返回 false 时返回业务码 500 消息“汇率更新失败”")
        void updateRateFalseReturnsError() {
            // Arrange
            when(currencyService.updateRate(any(), any(), any(), any())).thenReturn(false);
            ExchangeRateUpdateRequest request = new ExchangeRateUpdateRequest();
            request.setFromCurrency("USD");
            request.setToCurrency("CNY");
            request.setRate(new BigDecimal("7.2"));

            // Act
            ApiResponse<Boolean> response = controller.updateExchangeRate(request);

            // Assert
            assertThat(response.getCode()).isEqualTo(500);
            assertThat(response.getMessage()).isEqualTo("汇率更新失败");
            assertThat(response.getData()).isNull();
        }

        @Test
        @DisplayName("服务抛异常时返回业务码 500 并带异常信息")
        void updateRateExceptionReturnsError() {
            // Arrange
            when(currencyService.updateRate(any(), any(), any(), any()))
                    .thenThrow(new RuntimeException("boom"));
            ExchangeRateUpdateRequest request = new ExchangeRateUpdateRequest();
            request.setFromCurrency("USD");
            request.setToCurrency("CNY");
            request.setRate(new BigDecimal("7.2"));

            // Act
            ApiResponse<Boolean> response = controller.updateExchangeRate(request);

            // Assert
            assertThat(response.getCode()).isEqualTo(500);
            assertThat(response.getMessage()).contains("更新汇率失败");
            assertThat(response.getMessage()).contains("boom");
        }
    }

    @Nested
    @DisplayName("查询与转换接口")
    class QueryTests {

        @Test
        @DisplayName("汇率不存在时返回业务码 500 与固定消息")
        void latestRateMissingReturnsError() {
            // Arrange
            when(currencyService.getRate("USD", "CNY")).thenReturn(null);

            // Act
            ApiResponse<Map<String, Object>> response = controller.getLatestRate("USD", "CNY");

            // Assert
            assertThat(response.getCode()).isEqualTo(500);
            assertThat(response.getMessage()).isEqualTo("未找到汇率信息: USD -> CNY");
        }

        @Test
        @DisplayName("汇率存在时返回汇率及货币名称与符号")
        void latestRateReturnsFields() {
            // Arrange
            when(currencyService.getRate("USD", "CNY")).thenReturn(new BigDecimal("7.20"));
            when(currencyService.getCurrencyConfig("USD")).thenReturn(config("USD", "美元", "$"));
            when(currencyService.getCurrencyConfig("CNY")).thenReturn(config("CNY", "人民币", "¥"));

            // Act
            Map<String, Object> data = controller.getLatestRate("USD", "CNY").getData();

            // Assert
            assertThat(data.get("rate")).isEqualTo(new BigDecimal("7.20"));
            assertThat(data.get("fromCurrencyName")).isEqualTo("美元");
            assertThat(data.get("toCurrencyName")).isEqualTo("人民币");
            assertThat(data.get("fromSymbol")).isEqualTo("$");
            assertThat(data.get("toSymbol")).isEqualTo("¥");
        }

        @Test
        @DisplayName("货币转换返回六个字段")
        void convertReturnsFields() {
            // Arrange
            when(currencyService.convert(new BigDecimal("100"), "USD", "CNY")).thenReturn(new BigDecimal("720.00"));
            when(currencyService.getRate("USD", "CNY")).thenReturn(new BigDecimal("7.20"));
            when(currencyService.format(new BigDecimal("720.00"), "CNY")).thenReturn("¥720.00");
            CurrencyConvertRequest request = new CurrencyConvertRequest();
            request.setAmount(new BigDecimal("100"));
            request.setFromCurrency("USD");
            request.setToCurrency("CNY");

            // Act
            Map<String, Object> data = controller.convertCurrency(request).getData();

            // Assert
            assertThat(data).containsKeys("originalAmount", "fromCurrency", "toCurrency",
                    "convertedAmount", "exchangeRate", "formattedAmount");
            assertThat(data.get("convertedAmount")).isEqualTo(new BigDecimal("720.00"));
            assertThat(data.get("formattedAmount")).isEqualTo("¥720.00");
        }

        @Test
        @DisplayName("货币列表直接返回服务层结果")
        void supportedCurrenciesReturnsList() {
            // Arrange
            when(currencyService.getSupportedCurrencies())
                    .thenReturn(List.of(config("CNY", "人民币", "¥")));

            // Act
            ApiResponse<List<CurrencyConfig>> response = controller.getSupportedCurrencies();

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData()).hasSize(1);
            assertThat(response.getData().get(0).getCurrencyCode()).isEqualTo("CNY");
        }
    }
}
