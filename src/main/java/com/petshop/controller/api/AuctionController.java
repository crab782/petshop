package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.AuctionBid;
import com.petshop.entity.Product;
import com.petshop.service.AuctionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auctions")
public class AuctionController {

    @Autowired
    private AuctionService auctionService;

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<Product>>> getActiveAuctions() {
        List<Product> auctions = auctionService.getActiveAuctions();
        return ResponseEntity.ok(ApiResponse.success(auctions));
    }

    @GetMapping("/{productId}/bids")
    public ResponseEntity<ApiResponse<List<AuctionBid>>> getAuctionBids(
            @PathVariable Integer productId) {
        List<AuctionBid> bids = auctionService.getAuctionBids(productId);
        return ResponseEntity.ok(ApiResponse.success(bids));
    }

    @GetMapping("/{productId}/highest-bid")
    public ResponseEntity<ApiResponse<AuctionBid>> getHighestBid(
            @PathVariable Integer productId) {
        AuctionBid bid = auctionService.getHighestBid(productId);
        return ResponseEntity.ok(ApiResponse.success(bid));
    }

    @PostMapping("/{productId}/bid")
    public ResponseEntity<ApiResponse<AuctionBid>> placeBid(
            @PathVariable Integer productId,
            @RequestParam BigDecimal amount,
            @RequestParam Integer userId) {
        AuctionBid bid = auctionService.placeBid(productId, userId, amount);
        return ResponseEntity.ok(ApiResponse.success(bid));
    }

    @GetMapping("/user/{userId}/bids")
    public ResponseEntity<ApiResponse<List<AuctionBid>>> getUserBids(
            @PathVariable Integer userId) {
        List<AuctionBid> bids = auctionService.getUserBids(userId);
        return ResponseEntity.ok(ApiResponse.success(bids));
    }

    @GetMapping("/ending-soon")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getEndingSoonAuctions(
            @RequestParam(defaultValue = "30") int minutes) {
        List<Map<String, Object>> auctions = auctionService.getEndingSoonAuctions(minutes);
        return ResponseEntity.ok(ApiResponse.success(auctions));
    }

    @PostMapping("/{productId}/end")
    public ResponseEntity<ApiResponse<AuctionBid>> endAuction(
            @PathVariable Integer productId) {
        AuctionBid winningBid = auctionService.endAuction(productId);
        return ResponseEntity.ok(ApiResponse.success(winningBid));
    }

    @PostMapping("/{productId}/confirm-win")
    public ResponseEntity<ApiResponse<Map<String, Object>>> confirmAuctionWin(
            @PathVariable Integer productId) {
        Integer orderId = auctionService.confirmAuctionWin(productId);
        Map<String, Object> result = new HashMap<>();
        result.put("orderId", orderId);
        result.put("message", "拍卖成交确认成功");
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @PostMapping("/{productId}/cancel")
    public ResponseEntity<ApiResponse<String>> cancelAuction(
            @PathVariable Integer productId) {
        boolean success = auctionService.cancelAuction(productId);
        if (success) {
            return ResponseEntity.ok(ApiResponse.success("拍卖已取消"));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "取消拍卖失败"));
        }
    }

    @PostMapping("/process-expired")
    public ResponseEntity<ApiResponse<Map<String, Object>>> processExpiredAuctions() {
        int count = auctionService.processExpiredAuctions();
        Map<String, Object> result = new HashMap<>();
        result.put("processedCount", count);
        result.put("message", "已处理" + count + "个过期拍卖");
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
