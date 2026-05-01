package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.CurrencyConvertRequest;
import com.petshop.dto.ExchangeRateUpdateRequest;
import com.petshop.entity.CurrencyConfig;
import com.petshop.entity.CurrencyRate;
import com.petshop.exception.BusinessException;
import com.petshop.service.currency.CurrencyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/currency")
@RequiredArgsConstructor
@Tag(name = "多币种管理", description = "多币种支持相关接口")
public class CurrencyController {

    private final CurrencyService currencyService;

    @PostMapping("/rate")
    @Operation(summary = "更新汇率", description = "更新指定货币对的汇率信息")
    public ApiResponse<Boolean> updateExchangeRate(@Valid @RequestBody ExchangeRateUpdateRequest request) {
        log.info("更新汇率: {} -> {}, rate={}", 
                request.getFromCurrency(), request.getToCurrency(), request.getRate());
        
        try {
            String rateSource = request.getRateSource() != null ? request.getRateSource() : "MANUAL";
            boolean result = currencyService.updateRate(
                    request.getFromCurrency(),
                    request.getToCurrency(),
                    request.getRate(),
                    rateSource
            );
            
            if (result) {
                return ApiResponse.success("汇率更新成功", true);
            } else {
                return ApiResponse.error("汇率更新失败");
            }
        } catch (Exception e) {
            log.error("更新汇率失败", e);
            return ApiResponse.error("更新汇率失败: " + e.getMessage());
        }
    }

    @PostMapping("/convert")
    @Operation(summary = "货币转换", description = "将金额从一种货币转换为另一种货币")
    public ApiResponse<Map<String, Object>> convertCurrency(@Valid @RequestBody CurrencyConvertRequest request) {
        log.info("货币转换: {} {} -> {}", 
                request.getAmount(), request.getFromCurrency(), request.getToCurrency());
        
        try {
            BigDecimal convertedAmount = currencyService.convert(
                    request.getAmount(),
                    request.getFromCurrency(),
                    request.getToCurrency()
            );
            
            BigDecimal rate = currencyService.getRate(
                    request.getFromCurrency(),
                    request.getToCurrency()
            );
            
            String formattedAmount = currencyService.format(
                    convertedAmount,
                    request.getToCurrency()
            );
            
            Map<String, Object> result = new HashMap<>();
            result.put("originalAmount", request.getAmount());
            result.put("fromCurrency", request.getFromCurrency());
            result.put("toCurrency", request.getToCurrency());
            result.put("convertedAmount", convertedAmount);
            result.put("exchangeRate", rate);
            result.put("formattedAmount", formattedAmount);
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("货币转换失败", e);
            return ApiResponse.error("货币转换失败: " + e.getMessage());
        }
    }

    @GetMapping("/list")
    @Operation(summary = "获取支持的货币列表", description = "获取系统支持的所有货币列表")
    public ApiResponse<List<CurrencyConfig>> getSupportedCurrencies() {
        log.info("获取支持的货币列表");
        
        try {
            List<CurrencyConfig> currencies = currencyService.getSupportedCurrencies();
            return ApiResponse.success(currencies);
        } catch (Exception e) {
            log.error("获取货币列表失败", e);
            return ApiResponse.error("获取货币列表失败: " + e.getMessage());
        }
    }

    @GetMapping("/rate/{from}/{to}")
    @Operation(summary = "获取最新汇率", description = "获取指定货币对的最新汇率")
    public ApiResponse<Map<String, Object>> getLatestRate(
            @Parameter(description = "源货币代码") @PathVariable String from,
            @Parameter(description = "目标货币代码") @PathVariable String to) {
        log.info("获取最新汇率: {} -> {}", from, to);
        
        try {
            BigDecimal rate = currencyService.getRate(from, to);
            
            if (rate == null) {
                return ApiResponse.error("未找到汇率信息: " + from + " -> " + to);
            }
            
            CurrencyConfig fromConfig = currencyService.getCurrencyConfig(from);
            CurrencyConfig toConfig = currencyService.getCurrencyConfig(to);
            
            Map<String, Object> result = new HashMap<>();
            result.put("fromCurrency", from);
            result.put("toCurrency", to);
            result.put("rate", rate);
            result.put("fromCurrencyName", fromConfig != null ? fromConfig.getCurrencyName() : from);
            result.put("toCurrencyName", toConfig != null ? toConfig.getCurrencyName() : to);
            result.put("fromSymbol", fromConfig != null ? fromConfig.getCurrencySymbol() : from);
            result.put("toSymbol", toConfig != null ? toConfig.getCurrencySymbol() : to);
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取汇率失败", e);
            return ApiResponse.error("获取汇率失败: " + e.getMessage());
        }
    }

    @GetMapping("/base")
    @Operation(summary = "获取基础货币", description = "获取系统设置的基础货币")
    public ApiResponse<CurrencyConfig> getBaseCurrency() {
        log.info("获取基础货币");
        
        try {
            CurrencyConfig baseCurrency = currencyService.getBaseCurrency();
            if (baseCurrency == null) {
                return ApiResponse.error("未设置基础货币");
            }
            return ApiResponse.success(baseCurrency);
        } catch (Exception e) {
            log.error("获取基础货币失败", e);
            return ApiResponse.error("获取基础货币失败: " + e.getMessage());
        }
    }

    @GetMapping("/history/{from}/{to}")
    @Operation(summary = "获取汇率历史", description = "获取指定货币对的汇率历史记录")
    public ApiResponse<List<CurrencyRate>> getRateHistory(
            @Parameter(description = "源货币代码") @PathVariable String from,
            @Parameter(description = "目标货币代码") @PathVariable String to,
            @Parameter(description = "查询天数") @RequestParam(defaultValue = "7") int days) {
        log.info("获取汇率历史: {} -> {}, days={}", from, to, days);
        
        try {
            List<CurrencyRate> history = currencyService.getRateHistory(from, to, days);
            return ApiResponse.success(history);
        } catch (Exception e) {
            log.error("获取汇率历史失败", e);
            return ApiResponse.error("获取汇率历史失败: " + e.getMessage());
        }
    }

    @PostMapping("/auto-update")
    @Operation(summary = "自动更新汇率", description = "触发系统自动更新所有汇率")
    public ApiResponse<Boolean> autoUpdateRates() {
        log.info("触发自动更新汇率");
        
        try {
            boolean result = currencyService.autoUpdateRates();
            if (result) {
                return ApiResponse.success("汇率自动更新成功", true);
            } else {
                return ApiResponse.error("汇率自动更新失败");
            }
        } catch (Exception e) {
            log.error("自动更新汇率失败", e);
            return ApiResponse.error("自动更新汇率失败: " + e.getMessage());
        }
    }

    @GetMapping("/config/{currencyCode}")
    @Operation(summary = "获取货币配置", description = "获取指定货币的详细配置信息")
    public ApiResponse<CurrencyConfig> getCurrencyConfig(
            @Parameter(description = "货币代码") @PathVariable String currencyCode) {
        log.info("获取货币配置: {}", currencyCode);
        
        try {
            CurrencyConfig config = currencyService.getCurrencyConfig(currencyCode);
            if (config == null) {
                return ApiResponse.error("未找到货币配置: " + currencyCode);
            }
            return ApiResponse.success(config);
        } catch (Exception e) {
            log.error("获取货币配置失败", e);
            return ApiResponse.error("获取货币配置失败: " + e.getMessage());
        }
    }

    @GetMapping("/region/{regionCode}")
    @Operation(summary = "获取地区默认货币", description = "根据地区代码获取默认货币")
    public ApiResponse<CurrencyConfig> getRegionDefaultCurrency(
            @Parameter(description = "地区代码") @PathVariable String regionCode) {
        log.info("获取地区默认货币: {}", regionCode);
        
        try {
            CurrencyConfig config = currencyService.getRegionDefaultCurrency(regionCode);
            if (config == null) {
                return ApiResponse.error("未找到地区默认货币: " + regionCode);
            }
            return ApiResponse.success(config);
        } catch (Exception e) {
            log.error("获取地区默认货币失败", e);
            return ApiResponse.error("获取地区默认货币失败: " + e.getMessage());
        }
    }
}
