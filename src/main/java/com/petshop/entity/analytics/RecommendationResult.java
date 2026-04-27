package com.petshop.entity.analytics;

import com.baomidou.mybatisplus.annotation.FieldFill;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("recommendation_result")
public class RecommendationResult implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Integer userId;

    @TableField("strategy_id")
    private Integer strategyId;

    @TableField("recommend_type")
    private String recommendType;

    @TableField("recommend_item_id")
    private Integer recommendItemId;

    @TableField("recommend_item_type")
    private String recommendItemType;

    @TableField("score")
    private BigDecimal score;

    @TableField("rank_position")
    private Integer rankPosition;

    @TableField("reason")
    private String reason;

    @TableField("is_exposed")
    private Boolean isExposed;

    @TableField("exposed_at")
    private LocalDateTime exposedAt;

    @TableField("is_clicked")
    private Boolean isClicked;

    @TableField("clicked_at")
    private LocalDateTime clickedAt;

    @TableField("is_converted")
    private Boolean isConverted;

    @TableField("converted_at")
    private LocalDateTime convertedAt;

    @TableField("conversion_type")
    private String conversionType;

    @TableField("conversion_order_id")
    private Integer conversionOrderId;

    @TableField("conversion_amount")
    private BigDecimal conversionAmount;

    @TableField("dwell_time_seconds")
    private Integer dwellTimeSeconds;

    @TableField("scene")
    private String scene;

    @TableField("device_type")
    private String deviceType;

    @TableField("batch_id")
    private String batchId;

    @TableField("algorithm_version")
    private String algorithmVersion;

    @TableField("feature_vector")
    private String featureVector;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
