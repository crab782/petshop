package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;

@Data
@Accessors(chain = true)
public class CreditReportRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    private String idCard;

    private String name;

    private String phone;

    private String queryReason;

    private String consentToken;
}
