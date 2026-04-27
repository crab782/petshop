package com.petshop.mapper.marketing;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.marketing.CouponTemplate;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
@Tag(name = "优惠券模板 Mapper", description = "用于优惠券模板的管理和查询")
public interface CouponTemplateMapper extends BaseMapper<CouponTemplate> {

    @Select("SELECT COUNT(*) FROM marketing_coupon_template WHERE status = #{status} AND deleted = 0")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT * FROM marketing_coupon_template WHERE template_code = #{templateCode} AND deleted = 0")
    CouponTemplate selectByTemplateCode(@Param("templateCode") String templateCode);

    @Update("UPDATE marketing_coupon_template SET issued_quantity = issued_quantity + #{quantity}, updated_at = NOW() WHERE id = #{id} AND issued_quantity + #{quantity} <= total_quantity")
    int incrementIssuedQuantity(@Param("id") Long id, @Param("quantity") Integer quantity);

    @Select("SELECT * FROM marketing_coupon_template WHERE status = 'active' AND deleted = 0 AND valid_start_time <= NOW() AND valid_end_time >= NOW() ORDER BY created_at DESC")
    List<CouponTemplate> selectActiveTemplates();

    @Select("SELECT coupon_type, COUNT(*) as count FROM marketing_coupon_template WHERE deleted = 0 GROUP BY coupon_type")
    List<Map<String, Object>> countGroupByCouponType();

    @Select("SELECT DATE(created_at) as date, COUNT(*) as count FROM marketing_coupon_template WHERE deleted = 0 AND created_at >= #{startDate} AND created_at <= #{endDate} GROUP BY DATE(created_at) ORDER BY date")
    List<Map<String, Object>> countByDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
}
