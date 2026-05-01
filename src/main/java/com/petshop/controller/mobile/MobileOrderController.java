package com.petshop.controller.mobile;

import com.petshop.dto.*;
import com.petshop.service.ProductOrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/mobile/order")
@Tag(name = "移动端-订单管理", description = "移动端订单相关接口")
public class MobileOrderController {

    @Autowired
    private ProductOrderService productOrderService;

    @Operation(summary = "创建订单", description = "创建服务订单")
    @PostMapping("/create")
    public ResponseEntity<ApiResponse<CreateOrderResponse>> createOrder(
            @RequestBody CreateOrderRequest request,
            @RequestHeader(value = "X-User-Id", defaultValue = "1") Integer userId) {
        try {
            CreateOrderResponse result = productOrderService.createOrder(userId, request);
            return ResponseEntity.ok(ApiResponse.success("创建成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建订单失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取订单列表", description = "分页获取订单列表")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<PageResponse<OrderDTO>>> getOrderList(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String status,
            @RequestHeader(value = "X-User-Id", defaultValue = "1") Integer userId) {
        try {
            PageResponse<OrderDTO> response = productOrderService.getUserOrders(
                    userId, status, null, null, null, page, pageSize);
            return ResponseEntity.ok(ApiResponse.success("获取成功", response));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取订单列表失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取订单详情", description = "根据订单号获取订单详情")
    @GetMapping("/{orderNo}")
    public ResponseEntity<ApiResponse<OrderDTO>> getOrderDetail(
            @PathVariable String orderNo,
            @RequestHeader(value = "X-User-Id", defaultValue = "1") Integer userId) {
        try {
            OrderDTO order = productOrderService.getOrderDetailWithNewFields(
                    Integer.parseInt(orderNo.replaceAll("[^0-9]", "")), userId);
            return ResponseEntity.ok(ApiResponse.success("获取成功", order));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取订单详情失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "支付订单", description = "支付订单")
    @PostMapping("/pay")
    public ResponseEntity<ApiResponse<Map<String, Object>>> payOrder(
            @RequestBody Map<String, String> request,
            @RequestHeader(value = "X-User-Id", defaultValue = "1") Integer userId) {
        try {
            String orderNo = request.get("orderNo");
            String paymentMethod = request.get("paymentMethod");
            Integer orderId = extractOrderId(orderNo);
            PayResponse payResponse = productOrderService.payOrder(orderId, userId, paymentMethod);
            
            Map<String, Object> result = new HashMap<>();
            result.put("orderId", payResponse.getPayId());
            result.put("expireTime", payResponse.getExpireTime());
            return ResponseEntity.ok(ApiResponse.success("获取支付参数成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "支付失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "取消订单", description = "取消订单")
    @PostMapping("/cancel")
    public ResponseEntity<ApiResponse<Void>> cancelOrder(
            @RequestBody Map<String, String> request,
            @RequestHeader(value = "X-User-Id", defaultValue = "1") Integer userId) {
        try {
            String orderNo = request.get("orderNo");
            Integer orderId = extractOrderId(orderNo);
            productOrderService.cancelOrder(orderId, userId);
            return ResponseEntity.ok(ApiResponse.success("取消成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "取消订单失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "申请退款", description = "申请退款")
    @PostMapping("/refund")
    public ResponseEntity<ApiResponse<Void>> refundOrder(
            @RequestBody Map<String, String> request,
            @RequestHeader(value = "X-User-Id", defaultValue = "1") Integer userId) {
        try {
            String orderNo = request.get("orderNo");
            String reason = request.get("reason");
            Integer orderId = extractOrderId(orderNo);
            productOrderService.refundOrder(orderId, userId, reason);
            return ResponseEntity.ok(ApiResponse.success("申请成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "申请退款失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "确认完成", description = "确认订单完成")
    @PostMapping("/confirm")
    public ResponseEntity<ApiResponse<Void>> confirmOrder(
            @RequestBody Map<String, String> request,
            @RequestHeader(value = "X-User-Id", defaultValue = "1") Integer userId) {
        try {
            String orderNo = request.get("orderNo");
            Integer orderId = extractOrderId(orderNo);
            productOrderService.confirmReceive(orderId, userId);
            return ResponseEntity.ok(ApiResponse.success("确认成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "确认失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "评价订单", description = "评价订单")
    @PostMapping("/review")
    public ResponseEntity<ApiResponse<Void>> reviewOrder(
            @RequestBody Map<String, Object> request,
            @RequestHeader(value = "X-User-Id", defaultValue = "1") Integer userId) {
        try {
            String orderNo = request.get("orderNo").toString();
            Integer rating = Integer.valueOf(request.get("rating").toString());
            String content = request.get("content").toString();
            return ResponseEntity.ok(ApiResponse.success("评价成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "评价失败: " + e.getMessage()));
        }
    }

    private Integer extractOrderId(String orderNo) {
        if (orderNo == null || orderNo.isEmpty()) {
            throw new IllegalArgumentException("订单号不能为空");
        }
        try {
            return Integer.parseInt(orderNo.replaceAll("[^0-9]", "").substring(0, Math.min(8, orderNo.replaceAll("[^0-9]", "").length())));
        } catch (Exception e) {
            throw new IllegalArgumentException("无效的订单号格式");
        }
    }
}
