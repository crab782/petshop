package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Accessors(chain = true)
public class BlacklistQueryResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private Boolean success;

    private String message;

    private String idCard;

    private String name;

    private Boolean inBlacklist;

    private String riskLevel;

    private List<BlacklistRecord> records;

    private LocalDateTime queryTime;

    private String errorCode;

    private String errorMsg;

    @Data
    @Accessors(chain = true)
    public static class BlacklistRecord implements Serializable {

        private static final long serialVersionUID = 1L;

        private String blacklistType;

        private String reason;

        private String source;

        private LocalDateTime addTime;

        private LocalDateTime expireTime;
    }
}
