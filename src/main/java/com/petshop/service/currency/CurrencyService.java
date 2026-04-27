package com.petshop.service.currency;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.CurrencyConfig;
import com.petshop.entity.CurrencyRate;

import java.math.BigDecimal;
import java.util.List;

/**
 * 多币种服务接口
 */
public interface CurrencyService extends IService<CurrencyRate> {

    /**
     * 获取所有支持的货币列表
     *
     * @return 货币配置列表
     */
    List<CurrencyConfig> getSupportedCurrencies();

    /**
     * 获取基础货币
     *
     * @return 基础货币配置
     */
    CurrencyConfig getBaseCurrency();

    /**
     * 切换货币
     *
     * @param currencyCode 货币代码
     * @return 是否切换成功
     */
    boolean switchCurrency(String currencyCode);

    /**
     * 获取汇率
     *
     * @param fromCurrency 源货币
     * @param toCurrency   目标货币
     * @return 汇率
     */
    BigDecimal getRate(String fromCurrency, String toCurrency);

    /**
     * 获取实时汇率
     *
     * @param fromCurrency 源货币
     * @param toCurrency   目标货币
     * @return 汇率
     */
    BigDecimal getLiveRate(String fromCurrency, String toCurrency);

    /**
     * 货币转换
     *
     * @param amount       金额
     * @param fromCurrency 源货币
     * @param toCurrency   目标货币
     * @return 转换后的金额
     */
    BigDecimal convert(BigDecimal amount, String fromCurrency, String toCurrency);

    /**
     * 格式化货币金额
     *
     * @param amount       金额
     * @param currencyCode 货币代码
     * @return 格式化后的字符串
     */
    String format(BigDecimal amount, String currencyCode);

    /**
     * 更新汇率
     *
     * @param fromCurrency 源货币
     * @param toCurrency   目标货币
     * @param rate         汇率
     * @param rateSource   汇率来源
     * @return 是否更新成功
     */
    boolean updateRate(String fromCurrency, String toCurrency, BigDecimal rate, String rateSource);

    /**
     * 批量更新汇率
     *
     * @param rates      汇率列表
     * @param rateSource 汇率来源
     * @return 是否更新成功
     */
    boolean batchUpdateRates(List<CurrencyRate> rates, String rateSource);

    /**
     * 自动更新汇率
     *
     * @return 是否更新成功
     */
    boolean autoUpdateRates();

    /**
     * 获取汇率历史
     *
     * @param fromCurrency 源货币
     * @param toCurrency   目标货币
     * @param days         天数
     * @return 汇率历史列表
     */
    List<CurrencyRate> getRateHistory(String fromCurrency, String toCurrency, int days);

    /**
     * 获取货币配置
     *
     * @param currencyCode 货币代码
     * @return 货币配置
     */
    CurrencyConfig getCurrencyConfig(String currencyCode);

    /**
     * 获取地区默认货币
     *
     * @param regionCode 地区代码
     * @return 货币配置
     */
    CurrencyConfig getRegionDefaultCurrency(String regionCode);
}
