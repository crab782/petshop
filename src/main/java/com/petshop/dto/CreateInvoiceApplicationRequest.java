package com.petshop.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class CreateInvoiceApplicationRequest {
    private Integer orderId;
    private String invoiceType;
    private String title;
    private String taxNumber;
    private BigDecimal amount;
    private String email;
    private String phone;
    private String address;
}
