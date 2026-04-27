package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskPriceBaseline;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

/**
 * 价格基准库 Mapper 接口
 * 用于价格基准库的管理和查询
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "价格基准库 Mapper", description = "用于价格基准库的管理和查询")
public interface PriceBaselineMapper extends BaseMapper<RiskPriceBaseline> {

    /**
     * 根据商品类型查询基准价格
     * 
     * @param productType 商品类型
     * @param baselineType 基准类型
     * @return 价格基准记录
     */
    @Select("SELECT * FROM risk_price_baseline WHERE product_type = #{productType} " +
            "AND baseline_type = #{baselineType} AND status = 'active' LIMIT 1")
    RiskPriceBaseline selectByProductType(
            @Param("productType") String productType,
            @Param("baselineType") String baselineType);

    /**
     * 根据分类 ID 查询基准价格
     * 
     * @param categoryId 分类 ID
     * @return 价格基准记录
     */
    @Select("SELECT * FROM risk_price_baseline WHERE category_id = #{categoryId} " +
            "AND status = 'active' ORDER BY baseline_type LIMIT 1")
    RiskPriceBaseline selectByCategoryId(@Param("categoryId") Integer categoryId);

    /**
     * 根据商品名称模糊查询基准价格
     * 
     * @param productName 商品名称
     * @return 价格基准记录列表
     */
    @Select("SELECT * FROM risk_price_baseline WHERE product_name LIKE CONCAT('%', #{productName}, '%') " +
            "AND status = 'active' ORDER BY sample_size DESC")
    List<RiskPriceBaseline> selectByProductName(@Param("productName") String productName);

    /**
     * 按商品类型统计基准价格
     * 
     * @param productType 商品类型
     * @return 统计信息
     */
    @Select("SELECT baseline_type, AVG(baseline_price) as avg_price, " +
            "MIN(min_price) as min_price, MAX(max_price) as max_price, " +
            "SUM(sample_size) as total_samples " +
            "FROM risk_price_baseline WHERE product_type = #{productType} " +
            "AND status = 'active' GROUP BY baseline_type")
    List<Map<String, Object>> groupByProductType(@Param("productType") String productType);

    /**
     * 按数据来源统计
     * 
     * @return 统计信息
     */
    @Select("SELECT data_source, COUNT(*) as count FROM risk_price_baseline " +
            "WHERE status = 'active' GROUP BY data_source")
    List<Map<String, Object>> groupByDataSource();

    /**
     * 按更新频率统计
     * 
     * @return 统计信息
     */
    @Select("SELECT update_frequency, COUNT(*) as count FROM risk_price_baseline " +
            "WHERE status = 'active' GROUP BY update_frequency")
    List<Map<String, Object>> groupByUpdateFrequency();

    /**
     * 查询所有启用的基准价格
     * 
     * @return 基准价格列表
     */
    @Select("SELECT * FROM risk_price_baseline WHERE status = 'active' " +
            "ORDER BY product_type, baseline_type")
    List<RiskPriceBaseline> selectAllEnabled();

    /**
     * 查询需要更新的基准价格（超过更新频率）
     * 
     * @param days 天数
     * @return 基准价格列表
     */
    @Select("SELECT * FROM risk_price_baseline WHERE status = 'active' " +
            "AND (last_updated_at IS NULL OR last_updated_at < DATE_SUB(NOW(), INTERVAL #{days} DAY)) " +
            "ORDER BY update_frequency, last_updated_at")
    List<RiskPriceBaseline> selectNeedUpdate(@Param("days") Integer days);

    /**
     * 查询基准价格范围
     * 
     * @param productType 商品类型
     * @return 价格范围信息
     */
    @Select("SELECT MIN(min_price) as global_min, MAX(max_price) as global_max, " +
            "AVG(baseline_price) as avg_price FROM risk_price_baseline " +
            "WHERE product_type = #{productType} AND status = 'active'")
    Map<String, Object> getPriceRange(@Param("productType") String productType);

    /**
     * 统计各商品类型的基准价格数量
     * 
     * @return 统计信息
     */
    @Select("SELECT product_type, COUNT(*) as count FROM risk_price_baseline " +
            "WHERE status = 'active' GROUP BY product_type")
    List<Map<String, Object>> countByProductType();

    /**
     * 统计各状态的基准价格数量
     * 
     * @return 统计信息
     */
    @Select("SELECT status, COUNT(*) as count FROM risk_price_baseline " +
            "GROUP BY status")
    List<Map<String, Object>> countByStatus();

    /**
     * 统计各基准类型的数量
     * 
     * @return 统计信息
     */
    @Select("SELECT baseline_type, COUNT(*) as count FROM risk_price_baseline " +
            "WHERE status = 'active' GROUP BY baseline_type")
    List<Map<String, Object>> countByBaselineType();
}
