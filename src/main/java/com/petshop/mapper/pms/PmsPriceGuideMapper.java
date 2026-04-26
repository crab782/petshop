package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsPriceGuide;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 价格指导 Mapper 接口
 * 用于管理服务价格指导体系
 */
@Mapper
public interface PmsPriceGuideMapper extends BaseMapper<PmsPriceGuide> {

    /**
     * 根据服务项 ID 查询价格指导
     * @param serviceItemId 服务项 ID
     * @return 价格指导列表
     */
    @Select("SELECT * FROM pms_price_guide WHERE service_item_id = #{serviceItemId} ORDER BY created_at DESC")
    List<PmsPriceGuide> selectByServiceItemId(@Param("serviceItemId") Integer serviceItemId);

    /**
     * 根据商家 ID 查询价格指导
     * @param merchantId 商家 ID
     * @return 价格指导列表
     */
    @Select("SELECT * FROM pms_price_guide WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<PmsPriceGuide> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据价格类型查询
     * @param priceType 价格类型
     * @return 价格指导列表
     */
    @Select("SELECT * FROM pms_price_guide WHERE price_type = #{priceType} ORDER BY created_at DESC")
    List<PmsPriceGuide> selectByPriceType(@Param("priceType") String priceType);

    /**
     * 查询生效中的价格指导
     * @param currentTime 当前时间
     * @return 价格指导列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_price_guide " +
            "WHERE status = 1 " +
            "AND (effective_date IS NULL OR effective_date &lt;= #{currentTime}) " +
            "AND (expiry_date IS NULL OR expiry_date &gt;= #{currentTime}) " +
            "ORDER BY created_at DESC" +
            "</script>")
    List<PmsPriceGuide> selectEffectiveGuides(@Param("currentTime") LocalDateTime currentTime);

    /**
     * 查询某区域的价格指导
     * @param region 区域
     * @return 价格指导列表
     */
    @Select("SELECT * FROM pms_price_guide WHERE region = #{region} ORDER BY created_at DESC")
    List<PmsPriceGuide> selectByRegion(@Param("region") String region);

    /**
     * 查询价格区间统计
     * @param serviceItemId 服务项 ID
     * @return 平均推荐价格
     */
    @Select("SELECT AVG(recommended_price) FROM pms_price_guide WHERE service_item_id = #{serviceItemId}")
    BigDecimal avgRecommendedPrice(@Param("serviceItemId") Integer serviceItemId);

    /**
     * 查询最低价格
     * @param serviceItemId 服务项 ID
     * @return 最低价格
     */
    @Select("SELECT MIN(min_price) FROM pms_price_guide WHERE service_item_id = #{serviceItemId}")
    BigDecimal minPrice(@Param("serviceItemId") Integer serviceItemId);

    /**
     * 查询最高价格
     * @param serviceItemId 服务项 ID
     * @return 最高价格
     */
    @Select("SELECT MAX(max_price) FROM pms_price_guide WHERE service_item_id = #{serviceItemId}")
    BigDecimal maxPrice(@Param("serviceItemId") Integer serviceItemId);
}
