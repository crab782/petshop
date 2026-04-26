package com.petshop.dto;

import lombok.Data;

@Data
public class InvoiceDTO {
    private Integer id;
    private Integer applicationId;
    private String invoiceCode;
    private String invoiceNumber;
    private String pdfUrl;
    private String issuedAt;
    private String sentAt;
    private String sentMethod;
    private Integer downloadCount;
    private String createdAt;
    private String updatedAt;
}
