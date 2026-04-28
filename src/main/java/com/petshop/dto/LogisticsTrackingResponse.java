package com.petshop.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class LogisticsTrackingResponse {

    private String orderNo;
    private String logisticsNo;
    private String providerCode;
    private String providerName;

    private Integer status;
    private String statusDesc;

    private String senderName;
    private String senderPhone;
    private String senderCity;

    private String receiverName;
    private String receiverPhone;
    private String receiverCity;

    private BigDecimal weight;
    private BigDecimal freight;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime shipTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime estimatedTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime receivedTime;

    private List<TrackingNode> trackingNodes;

    @Data
    public static class TrackingNode {
        private String nodeCode;
        private String nodeDesc;
        private String location;

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime occurTime;

        private String operator;
        private String operatorPhone;
        private String remark;
    }
}
