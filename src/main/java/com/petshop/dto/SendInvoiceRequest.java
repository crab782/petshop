package com.petshop.dto;

import lombok.Data;

@Data
public class SendInvoiceRequest {
    private String sentMethod;
    private String email;
    private String phone;
}
