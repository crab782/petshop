package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.orderhub.entity.InvoiceApplication;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface InvoiceApplicationMapper extends BaseMapper<InvoiceApplication> {
    
    @Select("SELECT * FROM `invoice_application` WHERE id = #{id}")
    InvoiceApplication selectById(@Param("id") Integer id);
    
    @Select("SELECT * FROM `invoice_application` WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<InvoiceApplication> selectByUserId(@Param("userId") Integer userId);
    
    @Select("SELECT * FROM `invoice_application` WHERE status = #{status} ORDER BY created_at DESC")
    List<InvoiceApplication> selectByStatus(@Param("status") String status);
    
    @Select("SELECT * FROM `invoice_application` WHERE title LIKE CONCAT('%', #{title}, '%') OR tax_number LIKE CONCAT('%', #{taxNumber}, '%')")
    List<InvoiceApplication> searchByTitleOrTaxNumber(@Param("title") String title, @Param("taxNumber") String taxNumber);
}
