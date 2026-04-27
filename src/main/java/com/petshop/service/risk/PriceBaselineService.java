package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.PriceBaselineRequest;
import com.petshop.dto.risk.PriceBaselineDTO;
import com.petshop.entity.risk.RiskPriceBaseline;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 价格基准服务接口
 * 负责价格基准库管理、价格基准查询等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
public interface PriceBaselineService {

    /**
     * 创建价格基准
     *
     * @param request 创建请求
     * @return 价格基准实体
     */
    RiskPriceBaseline create(PriceBaselineRequest.CreateRequest request);

    /**
     * 更新价格基准
     *
     * @param request 更新请求
     * @return 价格基准实体
     */
    RiskPriceBaseline update(PriceBaselineRequest.UpdateRequest request);

    /**
     * 删除价格基准
     *
     * @param id 价格基准 ID
     */
    void delete(Long id);

    /**
     * 批量导入价格基准
     *
     * @param request 批量导入请求
     */
    void batchImport(PriceBaselineRequest.BatchImportRequest request);

    /**
     * 批量操作价格基准
     *
     * @param request 批量操作请求
     */
    void batchOperation(PriceBaselineRequest.BatchOperationRequest request);

    /**
     * 根据 ID 查询价格基准
     *
     * @param id 价格基准 ID
     * @return 价格基准实体
     */
    RiskPriceBaseline getById(Long id);

    /**
     * 分页查询价格基准
     *
     * @param request 查询请求
     * @return 分页结果
     */
    Page<RiskPriceBaseline> getPage(PriceBaselineRequest request);

    /**
     * 根据商品类型查询基准价格
     *
     * @param productType 商品类型
     * @param baselineType 基准类型
     * @return 价格基准实体
     */
    RiskPriceBaseline getByProductType(String productType, String baselineType);

    /**
     * 根据分类 ID 查询基准价格
     *
     * @param categoryId 分类 ID
     * @return 价格基准实体
     */
    RiskPriceBaseline getByCategoryId(Integer categoryId);

    /**
     * 获取所有启用的价格基准
     *
     * @return 价格基准列表
     */
    List<RiskPriceBaseline> getAllEnabled();

    /**
     * 按商品类型查询价格基准
     *
     * @param productType 商品类型
     * @return 价格基准列表
     */
    List<RiskPriceBaseline> getByProductType(String productType);

    /**
     * 按关键词搜索价格基准
     *
     * @param keyword 关键词
     * @return 价格基准列表
     */
    List<RiskPriceBaseline> searchByKeyword(String keyword);

    /**
     * 统计各商品类型的价格基准数量
     *
     * @return 统计结果
     */
    List<Map<String, Object>> countByProductType();

    /**
     * 统计各状态的价格基准数量
     *
     * @return 统计结果
     */
    List<Map<String, Object>> countByStatus();

    /**
     * 统计各基准类型的数量
     *
     * @return 统计结果
     */
    List<Map<String, Object>> countByBaselineType();

    /**
     * 按数据来源统计
     *
     * @return 统计结果
     */
    List<Map<String, Object>> countByDataSource();

    /**
     * 获取价格范围
     *
     * @param productType 商品类型
     * @return 价格范围信息
     */
    Map<String, Object> getPriceRange(String productType);

    /**
     * 启用/禁用价格基准
     *
     * @param id 价格基准 ID
     * @param enabled 是否启用
     */
    void toggleStatus(Long id, boolean enabled);

    /**
     * 检测价格是否异常
     *
     * @param productType 商品类型
     * @param price 价格
     * @return 检测结果
     */
    Map<String, Object> checkPriceAbnormal(String productType, BigDecimal price);

    /**
     * 获取基准价格
     *
     * @param productType 商品类型
     * @return 基准价格
     */
    BigDecimal getBaselinePrice(String productType);
}
