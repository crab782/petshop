package com.petshop.controller.mobile;

import com.petshop.dto.*;
import com.petshop.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/mobile/order")
@Tag(name = "移动端-订单管理", description = "移动端订单相关接口")
public class MobileOrderController {

    @Autowired
    private OrderService orderService;

    @Operation(summary = "创建订单", description = "创建服务订单")
    @PostMapping("/create")
    public ResponseEntity<ApiResponse<CreateOrderResponse>> createOrder(
            @RequestBody CreateOrderRequest request) {
        try {
            CreateOrderResponse result = orderService.createOrder(request);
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
            @RequestParam(required = false) String status) {
        try {
            Pageable pageable = PageRequest.of(page - 1, pageSize);
            Page<OrderDTO> orderPage = orderService.getOrderList(pageable, null, status);
            
            PageResponse<OrderDTO> response = new PageResponse<>();
            response.setList(orderPage.getContent());
            response.setTotal(orderPage.getTotalElements());
            response.setPage(page);
            response.setPageSize(pageSize);
            response.setTotalPages(orderPage.getTotalPages());
            
            return ResponseEntity.ok(ApiResponse.success("获取成功", response));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取订单列表失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取订单详情", description = "根据订单号获取订单详情")
    @GetMapping("/{orderNo}")
    public ResponseEntity<ApiResponse<OrderDTO>> getOrderDetail(@PathVariable String orderNo) {
        try {
            OrderDTO order = orderService.getOrderByOrderNo(orderNo);
            return ResponseEntity.ok(ApiResponse.success("获取成功", order));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取订单详情失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "支付订单", description = "支付订单")
    @PostMapping("/pay")
    public ResponseEntity<ApiResponse<Map<String, Object>>> payOrder(@RequestBody Map<String, String> request) {
        try {
            String orderNo = request.get("orderNo");
            String paymentMethod = request.get("paymentMethod");
            Map<String, Object> payParams = orderService.payOrder(orderNo, paymentMethod);
            return ResponseEntity.ok(ApiResponse.success("获取支付参数成功", payParams));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "支付失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "取消订单", description = "取消订单")
    @PostMapping("/cancel")
    public ResponseEntity<ApiResponse<Void>> cancelOrder(@RequestBody Map<String, String> request) {
        try {
            String orderNo = request.get("orderNo");
            String reason = request.get("reason");
            OrderDTO order = orderService.getOrderByOrderNo(orderNo);
            if (order == null) {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "订单不存在"));
            }
            orderService.cancelOrder(order.getId(), reason);
            return ResponseEntity.ok(ApiResponse.success("取消成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "取消订单失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "申请退款", description = "申请退款")
    @PostMapping("/refund")
    public ResponseEntity<ApiResponse<Void>> refundOrder(@RequestBody Map<String, String> request) {
        try {
            String orderNo = request.get("orderNo");
            String reason = request.get("reason");
            OrderDTO order = orderService.getOrderByOrderNo(orderNo);
            if (order == null) {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "订单不存在"));
            }
            orderService.refundOrder(orderNo, reason);
            return ResponseEntity.ok(ApiResponse.success("申请成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "申请退款失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "确认完成", description = "确认订单完成")
    @PostMapping("/confirm")
    public ResponseEntity<ApiResponse<Void>> confirmOrder(@RequestBody Map<String, String> request) {
        try {
            String orderNo = request.get("orderNo");
            orderService.confirmOrder(orderNo);
            return ResponseEntity.ok(ApiResponse.success("确认成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "确认失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "评价订单", description = "评价订单")
    @PostMapping("/review")
    public ResponseEntity<ApiResponse<Void>> reviewOrder(@RequestBody Map<String, Object> request) {
        try {
            String orderNo = request.get("orderNo").toString();
            Integer rating = (Integer) request.get("rating");
            String content = (String) request.get("content");
            orderService.reviewOrder(orderNo, rating, content);
            return ResponseEntity.ok(ApiResponse.success("评价成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "评价失败: " + e.getMessage()));
        }
    }
}
