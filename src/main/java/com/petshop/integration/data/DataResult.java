package com.petshop.integration.data;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DataResult<T> {
    
    private boolean success;
    
    private String message;
    
    private T data;
    
    private List<T> dataList;
    
    private Long total;
    
    private Integer pageNum;
    
    private Integer pageSize;
    
    private String errorCode;
    
    private LocalDateTime timestamp;
    
    private Map<String, Object> metadata;
    
    private String version;
    
    public Map<String, Object> getMetadata() {
        if (metadata == null) {
            metadata = new HashMap<>();
        }
        return metadata;
    }
    
    public static <T> DataResult<T> success(T data) {
        return DataResult.<T>builder()
                .success(true)
                .data(data)
                .timestamp(LocalDateTime.now())
                .build();
    }
    
    public static <T> DataResult<T> success(T data, Long total) {
        return DataResult.<T>builder()
                .success(true)
                .data(data)
                .total(total)
                .timestamp(LocalDateTime.now())
                .build();
    }
    
    public static <T> DataResult<T> successList(List<T> dataList, Long total) {
        return DataResult.<T>builder()
                .success(true)
                .dataList(dataList)
                .total(total)
                .timestamp(LocalDateTime.now())
                .build();
    }
    
    public static <T> DataResult<T> error(String message) {
        return DataResult.<T>builder()
                .success(false)
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }
    
    public static <T> DataResult<T> error(String errorCode, String message) {
        return DataResult.<T>builder()
                .success(false)
                .errorCode(errorCode)
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }
}
