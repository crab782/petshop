package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class InvoiceApplicationDTO {
    private Integer id;
    private Integer orderId;
    private Integer userId;
    private String invoiceType;
    private String title;
    private String taxNumber;
    private String amount;
    private String email;
    private String phone;
    private String address;
    private String status;
    private String rejectReason;
    private Integer reviewerId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
