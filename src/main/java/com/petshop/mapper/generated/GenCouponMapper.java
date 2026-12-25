package com.petshop.mapper.generated;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.marketing.Coupon;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

@Mapper
@Component("genCouponMapper")
public interface GenCouponMapper extends BaseMapper<Coupon> {
}
