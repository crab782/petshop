package com.petshop.entity.bi;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("bi_merchant_weight")
public class MerchantWeight {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long merchantId;

    private BigDecimal weightScore;

    private BigDecimal searchWeight;

    private BigDecimal penaltyScore;

    private String penaltyReason;

    private LocalDateTime penaltyStartTime;

    private LocalDateTime penaltyEndTime;

    private Boolean isActive;

    private String status;

    private String remark;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
