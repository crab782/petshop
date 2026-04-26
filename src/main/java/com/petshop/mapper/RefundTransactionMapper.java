package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.RefundTransaction;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface RefundTransactionMapper extends BaseMapper<RefundTransaction> {

    List<RefundTransaction> selectByRefundId(@Param("refundId") Integer refundId);

    List<RefundTransaction> selectByStatus(@Param("status") String status);

    Long countByStatus(@Param("status") String status);
}
