package com.petshop.service.currency.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.CurrencyConfig;
import com.petshop.entity.CurrencyRate;
import com.petshop.entity.CurrencyRateHistory;
import com.petshop.mapper.CurrencyConfigMapper;
import com.petshop.mapper.CurrencyRateHistoryMapper;
import com.petshop.mapper.CurrencyRateMapper;
import com.petshop.service.currency.CurrencyService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

/**
 * 多币种服务实现类
 */
@Slf4j
@Service
@Transactional(rollbackFor = Exception.class)
public class CurrencyServiceImpl extends ServiceImpl<CurrencyRateMapper, CurrencyRate> implements CurrencyService {

    @Resource
    private CurrencyConfigMapper configMapper;

    @Resource
    private CurrencyRateHistoryMapper historyMapper;

    @Override
    public List<CurrencyConfig> getSupportedCurrencies() {
        LambdaQueryWrapper<CurrencyConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CurrencyConfig::getIsActive, true)
                .orderByAsc(CurrencyConfig::getSortOrder);
        return configMapper.selectList(wrapper);
    }

    @Override
    public CurrencyConfig getBaseCurrency() {
        LambdaQueryWrapper<CurrencyConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CurrencyConfig::getIsBase, true)
                .eq(CurrencyConfig::getIsActive, true);
        return configMapper.selectOne(wrapper);
    }

    @Override
    public boolean switchCurrency(String currencyCode) {
        CurrencyConfig config = getCurrencyConfig(currencyCode);
        if (config == null || !config.getIsActive()) {
            log.error("Currency not found or inactive: {}", currencyCode);
            return false;
        }
        return true;
    }

    @Override
    public BigDecimal getRate(String fromCurrency, String toCurrency) {
        if (fromCurrency.equals(toCurrency)) {
            return BigDecimal.ONE;
        }

        LambdaQueryWrapper<CurrencyRate> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CurrencyRate::getFromCurrency, fromCurrency)
                .eq(CurrencyRate::getToCurrency, toCurrency)
                .eq(CurrencyRate::getIsActive, true)
                .orderByDesc(CurrencyRate::getRateDate)
                .last("LIMIT 1");
        
        CurrencyRate rate = baseMapper.selectOne(wrapper);
        
        if (rate != null) {
            return rate.getRate();
        }

        CurrencyRate inverseRate = baseMapper.selectOne(
            new LambdaQueryWrapper<CurrencyRate>()
                .eq(CurrencyRate::getFromCurrency, toCurrency)
                .eq(CurrencyRate::getToCurrency, fromCurrency)
                .eq(CurrencyRate::getIsActive, true)
                .orderByDesc(CurrencyRate::getRateDate)
                .last("LIMIT 1")
        );
        
        if (inverseRate != null && inverseRate.getInverseRate() != null) {
            return inverseRate.getInverseRate();
        }
        
        log.error("Exchange rate not found: {} -> {}", fromCurrency, toCurrency);
        return null;
    }

    @Override
    public BigDecimal getLiveRate(String fromCurrency, String toCurrency) {
        LambdaQueryWrapper<CurrencyRate> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CurrencyRate::getFromCurrency, fromCurrency)
                .eq(CurrencyRate::getToCurrency, toCurrency)
                .eq(CurrencyRate::getIsActive, true)
                .eq(CurrencyRate::getIsLive, true)
                .orderByDesc(CurrencyRate::getRateDate)
                .last("LIMIT 1");
        
        CurrencyRate rate = baseMapper.selectOne(wrapper);
        return rate != null ? rate.getRate() : getRate(fromCurrency, toCurrency);
    }

    @Override
    public BigDecimal convert(BigDecimal amount, String fromCurrency, String toCurrency) {
        if (fromCurrency.equals(toCurrency)) {
            return amount;
        }

        BigDecimal rate = getRate(fromCurrency, toCurrency);
        if (rate == null) {
            log.error("Cannot convert currency: {} -> {}", fromCurrency, toCurrency);
            return amount;
        }

        return amount.multiply(rate).setScale(2, RoundingMode.HALF_UP);
    }

    @Override
    public String format(BigDecimal amount, String currencyCode) {
        CurrencyConfig config = getCurrencyConfig(currencyCode);
        if (config == null) {
            return amount.setScale(2, RoundingMode.HALF_UP).toString();
        }

        int decimalPlaces = config.getDecimalPlaces() != null ? config.getDecimalPlaces() : 2;
        String formattedAmount = amount.setScale(decimalPlaces, RoundingMode.HALF_UP).toString();
        
        String symbol = config.getCurrencySymbol();
        String position = config.getSymbolPosition();
        
        if ("left".equals(position)) {
            return symbol + formattedAmount;
        } else if ("right".equals(position)) {
            return formattedAmount + symbol;
        } else if ("left_with_space".equals(position)) {
            return symbol + " " + formattedAmount;
        } else if ("right_with_space".equals(position)) {
            return formattedAmount + " " + symbol;
        }
        
        return symbol + formattedAmount;
    }

    @Override
    public boolean updateRate(String fromCurrency, String toCurrency, BigDecimal rate, String rateSource) {
        LambdaQueryWrapper<CurrencyRate> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CurrencyRate::getFromCurrency, fromCurrency)
                .eq(CurrencyRate::getToCurrency, toCurrency)
                .eq(CurrencyRate::getRateDate, LocalDate.now());
        
        CurrencyRate existingRate = baseMapper.selectOne(wrapper);
        
        if (existingRate != null) {
            existingRate.setRate(rate);
            existingRate.setInverseRate(BigDecimal.ONE.divide(rate, 8, RoundingMode.HALF_UP));
            existingRate.setRateSource(rateSource);
            existingRate.setUpdatedAt(LocalDateTime.now());
            return baseMapper.updateById(existingRate) > 0;
        } else {
            CurrencyRate newRate = new CurrencyRate();
            newRate.setFromCurrency(fromCurrency);
            newRate.setToCurrency(toCurrency);
            newRate.setRate(rate);
            newRate.setInverseRate(BigDecimal.ONE.divide(rate, 8, RoundingMode.HALF_UP));
            newRate.setRateDate(LocalDateTime.of(LocalDate.now(), LocalTime.MIN));
            newRate.setRateSource(rateSource);
            newRate.setIsActive(true);
            newRate.setCreatedAt(LocalDateTime.now());
            newRate.setUpdatedAt(LocalDateTime.now());
            return baseMapper.insert(newRate) > 0;
        }
    }

    @Override
    public boolean batchUpdateRates(List<CurrencyRate> rates, String rateSource) {
        for (CurrencyRate rate : rates) {
            if (!updateRate(rate.getFromCurrency(), rate.getToCurrency(), rate.getRate(), rateSource)) {
                return false;
            }
        }
        return true;
    }

    @Override
    public boolean autoUpdateRates() {
        log.info("Auto updating exchange rates...");
        CurrencyConfig baseCurrency = getBaseCurrency();
        if (baseCurrency == null) {
            log.error("Base currency not found");
            return false;
        }

        List<CurrencyConfig> currencies = getSupportedCurrencies();
        for (CurrencyConfig currency : currencies) {
            if (!currency.getCurrencyCode().equals(baseCurrency.getCurrencyCode())) {
                log.info("Would update rate for: {} -> {}", baseCurrency.getCurrencyCode(), currency.getCurrencyCode());
            }
        }
        
        return true;
    }

    @Override
    public List<CurrencyRate> getRateHistory(String fromCurrency, String toCurrency, int days) {
        LocalDateTime startTime = LocalDateTime.of(LocalDate.now().minusDays(days), LocalTime.MIN);
        
        LambdaQueryWrapper<CurrencyRate> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CurrencyRate::getFromCurrency, fromCurrency)
                .eq(CurrencyRate::getToCurrency, toCurrency)
                .ge(CurrencyRate::getRateDate, startTime)
                .orderByDesc(CurrencyRate::getRateDate);
        
        return baseMapper.selectList(wrapper);
    }

    @Override
    public CurrencyConfig getCurrencyConfig(String currencyCode) {
        LambdaQueryWrapper<CurrencyConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CurrencyConfig::getCurrencyCode, currencyCode);
        return configMapper.selectOne(wrapper);
    }

    @Override
    public CurrencyConfig getRegionDefaultCurrency(String regionCode) {
        LambdaQueryWrapper<CurrencyConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CurrencyConfig::getRegionCode, regionCode)
                .eq(CurrencyConfig::getIsActive, true);
        return configMapper.selectOne(wrapper);
    }
}
