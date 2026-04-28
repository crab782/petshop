package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.TaxFiling;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 税务申报 Mapper 接口
 */
@Mapper
public interface TaxFilingMapper extends BaseMapper<TaxFiling> {

    /**
     * 根据申报周期查询
     *
     * @param filingPeriod 申报周期
     * @return 税务申报记录
     */
    @Select("SELECT * FROM tax_filing WHERE filing_period = #{filingPeriod}")
    TaxFiling findByFilingPeriod(@Param("filingPeriod") String filingPeriod);

    /**
     * 查询指定状态的申报记录
     *
     * @param filingStatus 申报状态
     * @return 申报记录列表
     */
    @Select("SELECT * FROM tax_filing WHERE filing_status = #{filingStatus} ORDER BY filing_period DESC")
    List<TaxFiling> findByStatus(@Param("filingStatus") Integer filingStatus);

    /**
     * 查询指定年份的申报记录
     *
     * @param year 年份
     * @return 申报记录列表
     */
    @Select("SELECT * FROM tax_filing WHERE filing_period LIKE CONCAT(#{year}, '%') ORDER BY filing_period")
    List<TaxFiling> findByYear(@Param("year") String year);
}
