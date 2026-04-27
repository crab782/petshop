package com.petshop.mapper.cs;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.cs.Complaint;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Mapper
public interface ComplaintMapper extends BaseMapper<Complaint> {

    @Select("SELECT COUNT(*) FROM complaint WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT COUNT(*) FROM complaint WHERE user_id = #{userId}")
    Long countByUser(@Param("userId") Integer userId);

    @Select("SELECT COUNT(*) FROM complaint WHERE merchant_id = #{merchantId}")
    Long countByMerchant(@Param("merchantId") Integer merchantId);

    @Select("SELECT COUNT(*) FROM complaint WHERE handler_id = #{handlerId} AND status IN ('pending', 'processing')")
    Long countPendingByHandler(@Param("handlerId") Integer handlerId);

    @Select("SELECT COUNT(*) FROM complaint WHERE DATE(created_at) = CURDATE()")
    Long countToday();

    @Select("SELECT COUNT(*) FROM complaint WHERE DATE(created_at) = CURDATE() AND status = 'resolved'")
    Long countTodayResolved();

    @Select("SELECT SUM(compensation_amount) FROM complaint WHERE status = 'resolved' AND compensation_amount IS NOT NULL")
    BigDecimal sumCompensation();

    @Select("SELECT AVG(user_satisfaction) FROM complaint WHERE user_satisfaction IS NOT NULL")
    Double avgSatisfaction();

    @Select("SELECT status, COUNT(*) as count FROM complaint GROUP BY status")
    List<Map<String, Object>> countGroupByStatus();

    @Select("SELECT complaint_type, COUNT(*) as count FROM complaint GROUP BY complaint_type")
    List<Map<String, Object>> countGroupByType();

    @Select("SELECT complaint_category, COUNT(*) as count FROM complaint GROUP BY complaint_category")
    List<Map<String, Object>> countGroupByCategory();

    @Select("SELECT * FROM complaint WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<Complaint> selectByUser(@Param("userId") Integer userId);

    @Select("SELECT * FROM complaint WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<Complaint> selectByMerchant(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM complaint WHERE handler_id = #{handlerId} AND status IN ('pending', 'processing') ORDER BY priority DESC, created_at ASC")
    List<Complaint> selectPendingByHandler(@Param("handlerId") Integer handlerId);
}
