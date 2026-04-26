package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.orderhub.entity.Invoice;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface InvoiceMapper extends BaseMapper<Invoice> {
    
    @Select("SELECT * FROM `invoice` WHERE id = #{id}")
    Invoice selectById(@Param("id") Integer id);
    
    @Select("SELECT * FROM `invoice` WHERE application_id = #{applicationId}")
    Invoice selectByApplicationId(@Param("applicationId") Integer applicationId);
    
    @Select("SELECT * FROM `invoice` WHERE invoice_code = #{invoiceCode}")
    Invoice selectByInvoiceCode(@Param("invoiceCode") String invoiceCode);
    
    @Select("SELECT * FROM `invoice` WHERE invoice_number = #{invoiceNumber}")
    Invoice selectByInvoiceNumber(@Param("invoiceNumber") String invoiceNumber);
    
    @Select("SELECT * FROM `invoice` ORDER BY created_at DESC")
    List<Invoice> selectAll();
}
