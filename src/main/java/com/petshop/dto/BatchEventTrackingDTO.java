package com.petshop.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class BatchEventTrackingDTO {

    @NotEmpty(message = "事件列表不能为空")
    @Size(max = 100, message = "单次批量事件数量不能超过100个")
    private List<EventTrackingDTO> events;
}
