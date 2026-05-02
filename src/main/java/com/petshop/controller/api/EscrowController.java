package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.orderhub.entity.EscrowAccount;
import com.petshop.orderhub.entity.EscrowTransaction;
import com.petshop.orderhub.service.EscrowAccountService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "托管账户管理", description = "Escrow Account Management APIs")
@RestController
@RequestMapping("/api/escrow")
@RequiredArgsConstructor
public class EscrowController {

    private final EscrowAccountService escrowAccountService;

    @Operation(summary = "获取托管账户信息")
    @GetMapping("/account")
    public ApiResponse<EscrowAccount> getAccount(@AuthenticationPrincipal UserDetails userDetails) {
        String username = userDetails.getUsername();
        Integer userId = Integer.parseInt(username);
        
        EscrowAccount account = escrowAccountService.getUserAccount(userId);
        if (account == null) {
            account = escrowAccountService.createAccount(userId, null, "USER");
        }
        
        return ApiResponse.success(account);
    }

    @Operation(summary = "获取交易历史")
    @GetMapping("/transactions")
    public ApiResponse<Page<EscrowTransaction>> getTransactionHistory(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false) String transactionType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        String username = userDetails.getUsername();
        Integer userId = Integer.parseInt(username);
        
        EscrowAccount account = escrowAccountService.getUserAccount(userId);
        if (account == null) {
            Pageable pageable = PageRequest.of(page, size);
            return ApiResponse.success(new PageImpl<>(new ArrayList<>(), pageable, 0));
        }

        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<EscrowTransaction> transactions = escrowAccountService.getTransactionHistory(
                account.getId(), startDate, endDate, transactionType, pageable);
        
        return ApiResponse.success(transactions);
    }

    @Operation(summary = "确认收货（商品订单）")
    @PostMapping("/orders/{orderId}/confirm-receipt")
    public ApiResponse<Map<String, Object>> confirmReceipt(
            @PathVariable Integer orderId,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        String username = userDetails.getUsername();
        Integer userId = Integer.parseInt(username);
        
        boolean result = escrowAccountService.confirmReceipt(orderId, userId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", result);
        response.put("message", result ? "确认收货成功" : "确认收货失败");
        
        return result ? ApiResponse.success(response) : ApiResponse.error("确认收货失败");
    }

    @Operation(summary = "确认服务完成（服务订单）")
    @PostMapping("/orders/{orderId}/confirm-completion")
    public ApiResponse<Map<String, Object>> confirmServiceCompletion(
            @PathVariable Integer orderId,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        String username = userDetails.getUsername();
        Integer userId = Integer.parseInt(username);
        
        boolean result = escrowAccountService.confirmServiceCompletion(orderId, userId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", result);
        response.put("message", result ? "确认服务完成成功" : "确认服务完成失败");
        
        return result ? ApiResponse.success(response) : ApiResponse.error("确认服务完成失败");
    }

    @Operation(summary = "商家确认发货")
    @PostMapping("/orders/{orderId}/confirm-delivery")
    public ApiResponse<Map<String, Object>> confirmDelivery(
            @PathVariable Integer orderId,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);
        
        boolean result = escrowAccountService.confirmDelivery(orderId, merchantId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", result);
        response.put("message", result ? "确认发货成功" : "确认发货失败");
        
        return result ? ApiResponse.success(response) : ApiResponse.error("确认发货失败");
    }

    @Operation(summary = "获取账户余额统计")
    @GetMapping("/account/stats")
    public ApiResponse<Map<String, Object>> getAccountStats(
            @AuthenticationPrincipal UserDetails userDetails) {
        
        String username = userDetails.getUsername();
        Integer userId = Integer.parseInt(username);
        
        EscrowAccount account = escrowAccountService.getUserAccount(userId);
        if (account == null) {
            Map<String, Object> emptyStats = new HashMap<>();
            emptyStats.put("balance", BigDecimal.ZERO);
            emptyStats.put("frozenBalance", BigDecimal.ZERO);
            emptyStats.put("availableBalance", BigDecimal.ZERO);
            return ApiResponse.success(emptyStats);
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("balance", account.getBalance());
        stats.put("frozenBalance", account.getFrozenBalance());
        stats.put("availableBalance", account.getBalance().subtract(account.getFrozenBalance()));
        
        return ApiResponse.success(stats);
    }
}
