package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.InsuranceProduct;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 保险产品 Mapper 接口
 * 提供保险产品的数据库操作
 */
@Mapper
public interface InsuranceProductMapper extends BaseMapper<InsuranceProduct> {

    /**
     * 根据保险类型查询产品列表
     *
     * @param type 保险类型
     * @return 保险产品列表
     */
    List<InsuranceProduct> selectByType(@Param("type") String type);

    /**
     * 根据状态查询产品列表
     *
     * @param status 产品状态
     * @return 保险产品列表
     */
    List<InsuranceProduct> selectByStatus(@Param("status") String status);

    /**
     * 根据保险公司查询产品列表
     *
     * @param insuranceCompany 保险公司名称
     * @return 保险产品列表
     */
    List<InsuranceProduct> selectByInsuranceCompany(@Param("insuranceCompany") String insuranceCompany);

    /**
     * 根据类型和状态查询产品列表
     *
     * @param type   保险类型
     * @param status 产品状态
     * @return 保险产品列表
     */
    List<InsuranceProduct> selectByTypeAndStatus(@Param("type") String type, @Param("status") String status);

    /**
     * 根据保险公司和状态查询产品列表
     *
     * @param insuranceCompany 保险公司名称
     * @param status           产品状态
     * @return 保险产品列表
     */
    List<InsuranceProduct> selectByCompanyAndStatus(
            @Param("insuranceCompany") String insuranceCompany,
            @Param("status") String status);
}
