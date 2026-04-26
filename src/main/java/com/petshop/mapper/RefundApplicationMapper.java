package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.RefundApplication;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface RefundApplicationMapper extends BaseMapper<RefundApplication> {

    List<RefundApplication> selectByUserId(@Param("userId") Integer userId);

    List<RefundApplication> selectByMerchantId(@Param("merchantId") Integer merchantId);

    List<RefundApplication> selectByStatus(@Param("status") String status);

    Long countByStatus(@Param("status") String status);

    Long countByUserId(@Param("userId") Integer userId);

    Long countByMerchantId(@Param("merchantId") Integer merchantId);

    List<Map<String, Object>> getRefundStats(@Param("startTime") LocalDateTime startTime, 
                                              @Param("endTime") LocalDateTime endTime);

    List<Map<String, Object>> getRefundTrend(@Param("startTime") LocalDateTime startTime, 
                                              @Param("endTime") LocalDateTime endTime,
                                              @Param("groupBy") String groupBy);

    List<Map<String, Object>> getRefundReasons(@Param("startTime") LocalDateTime startTime, 
                                                @Param("endTime") LocalDateTime endTime);
}
