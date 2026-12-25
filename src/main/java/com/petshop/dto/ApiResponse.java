package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "API 统一响应")
public class ApiResponse<T> {
    
    @Schema(description = "状态码", example = "200")
    private int code;
    
    @Schema(description = "响应消息", example = "success")
    private String message;
    
    @Schema(description = "响应数据")
    private T data;
    
    @SuppressWarnings("unchecked")
    private static <T> ApiResponse<T> create(int code, String message, T data) {
        ApiResponse<T> response = new ApiResponse<>();
        response.setCode(code);
        response.setMessage(message);
        response.setData(data);
        return response;
    }
    
    public static <T> ApiResponse<T> success() {
        return create(200, "success", null);
    }
    
    public static <T> ApiResponse<T> success(T data) {
        return create(200, "success", data);
    }
    
    public static <T> ApiResponse<T> success(String message, T data) {
        return create(200, message, data);
    }
    
    public static <T> ApiResponse<T> success(String message) {
        return create(200, message, null);
    }
    
    public static ApiResponse<Boolean> success(boolean success, String message) {
        return create(200, message, success);
    }
    
    public static <T> ApiResponse<T> error(String message) {
        return create(500, message, null);
    }
    
    public static <T> ApiResponse<T> error(int code) {
        return create(code, "error", null);
    }
    
    public static <T> ApiResponse<T> error(int code, String message) {
        return create(code, message, null);
    }
    
    public static <T> ApiResponse<T> badRequest(String message) {
        return create(400, message, null);
    }
    
    public static <T> ApiResponse<T> unauthorized(String message) {
        return create(401, message, null);
    }
    
    public static <T> ApiResponse<T> forbidden(String message) {
        return create(403, message, null);
    }
    
    public static <T> ApiResponse<T> notFound(String message) {
        return create(404, message, null);
    }
    
    public static <T> ApiResponse<T> conflict(String message) {
        return create(409, message, null);
    }
    
    public static <T> ApiResponse<T> internalServerError(String message) {
        return create(500, message, null);
    }
    
    public boolean isSuccess() {
        return this.code == 200;
    }

    public int getCode() { return code; }
    public void setCode(int code) { this.code = code; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public T getData() { return data; }
    public void setData(T data) { this.data = data; }
}
