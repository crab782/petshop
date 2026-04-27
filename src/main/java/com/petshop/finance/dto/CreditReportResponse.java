package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Accessors(chain = true)
public class CreditReportResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private Boolean success;

    private String message;

    private String idCard;

    private String name;

    private Integer creditScore;

    private String creditLevel;

    private Integer overdueCount;

    private BigDecimal overdueAmount;

    private Integer loanCount;

    private BigDecimal totalLoanAmount;

    private BigDecimal outstandingAmount;

    private Integer creditCardCount;

    private BigDecimal creditCardLimit;

    private BigDecimal creditCardUsed;

    private List<CreditRecord> records;

    private LocalDateTime queryTime;

    private String errorCode;

    private String errorMsg;

    @Data
    @Accessors(chain = true)
    public static class CreditRecord implements Serializable {

        private static final long serialVersionUID = 1L;

        private String institution;

        private String type;

        private BigDecimal amount;

        private String status;

        private LocalDateTime occurTime;
    }
}
