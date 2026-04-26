package com.petshop.service;

import java.util.List;
import java.util.Map;

public interface ProductSizeService {

    /**
     * 解析尺码配置
     * @param sizeOptionsJson 尺码配置 JSON
     * @return 尺码选项列表
     */
    List<Map<String, Object>> parseSizeOptions(String sizeOptionsJson);

    /**
     * 验证尺码选择
     * @param sizeOptionsJson 尺码配置 JSON
     * @param selectedSize 选择的尺码
     * @return 是否有效
     */
    boolean validateSizeSelection(String sizeOptionsJson, String selectedSize);

    /**
     * 获取尺码库存
     * @param productId 商品 ID
     * @param size 尺码
     * @return 库存数量
     */
    Integer getSizeStock(Integer productId, String size);

    /**
     * 检查尺码库存是否充足
     * @param productId 商品 ID
     * @param size 尺码
     * @param quantity 数量
     * @return 是否充足
     */
    boolean isSizeStockSufficient(Integer productId, String size, int quantity);

    /**
     * 获取所有可用尺码
     * @param productId 商品 ID
     * @return 尺码列表
     */
    List<String> getAvailableSizes(Integer productId);

    /**
     * 扣减尺码库存
     * @param productId 商品 ID
     * @param size 尺码
     * @param quantity 数量
     * @return 是否成功
     */
    boolean reduceSizeStock(Integer productId, String size, int quantity);

    /**
     * 生成标准尺码配置
     * @param sizeType 尺码类型（clothing/shoes）
     * @return 尺码配置 JSON
     */
    String generateStandardSizeConfig(String sizeType);
}
