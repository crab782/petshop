package com.petshop.controller.promotion;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.promotion.PromotionFullReductionDTO;
import com.petshop.service.promotion.PromotionFullReductionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 满减活动控制器
 */
@RestController
@RequestMapping("/api/promotion/full-reduction")
public class PromotionFullReductionController {

    @Autowired
    private PromotionFullReductionService fullReductionService;

    @GetMapping
    public ApiResponse<Page<PromotionFullReductionDTO>> getList(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) Integer merchantId
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<PromotionFullReductionDTO> result = fullReductionService.search(merchantId, keyword, status, pageable);
        return ApiResponse.success(result);
    }

    @GetMapping("/{id}")
    public ApiResponse<PromotionFullReductionDTO> getById(@PathVariable Integer id) {
        PromotionFullReductionDTO dto = fullReductionService.getById(id);
        if (dto == null) {
            return ApiResponse.error("活动不存在");
        }
        return ApiResponse.success(dto);
    }

    @PostMapping
    public ApiResponse<PromotionFullReductionDTO> create(@RequestBody PromotionFullReductionDTO dto) {
        PromotionFullReductionDTO result = fullReductionService.create(dto);
        return ApiResponse.success("创建成功", result);
    }

    @PutMapping("/{id}")
    public ApiResponse<PromotionFullReductionDTO> update(
            @PathVariable Integer id,
            @RequestBody PromotionFullReductionDTO dto
    ) {
        dto.setId(id);
        PromotionFullReductionDTO result = fullReductionService.update(dto);
        return ApiResponse.success("更新成功", result);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        fullReductionService.delete(id);
        return ApiResponse.success("删除成功");
    }

    @PostMapping("/{id}/start")
    public ApiResponse<PromotionFullReductionDTO> start(@PathVariable Integer id) {
        PromotionFullReductionDTO result = fullReductionService.start(id);
        return ApiResponse.success("活动已启动", result);
    }

    @PostMapping("/{id}/end")
    public ApiResponse<PromotionFullReductionDTO> end(@PathVariable Integer id) {
        PromotionFullReductionDTO result = fullReductionService.end(id);
        return ApiResponse.success("活动已结束", result);
    }

    @PostMapping("/check")
    public ApiResponse<Map<String, Object>> checkEligibility(
            @RequestParam Integer promotionId,
            @RequestParam BigDecimal orderAmount,
            @RequestParam(required = false, defaultValue = "1") Integer orderQuantity,
            @RequestParam Integer userId
    ) {
        boolean eligible = fullReductionService.checkEligibility(promotionId, orderAmount, orderQuantity, userId);
        Map<String, Object> result = new HashMap<>();
        result.put("eligible", eligible);
        if (eligible) {
            BigDecimal discount = fullReductionService.calculateDiscount(promotionId, orderAmount, orderQuantity);
            result.put("discount", discount);
        }
        return ApiResponse.success(result);
    }

    @PostMapping("/calculate")
    public ApiResponse<BigDecimal> calculateDiscount(
            @RequestParam Integer promotionId,
            @RequestParam BigDecimal orderAmount,
            @RequestParam(required = false, defaultValue = "1") Integer orderQuantity
    ) {
        BigDecimal discount = fullReductionService.calculateDiscount(promotionId, orderAmount, orderQuantity);
        return ApiResponse.success(discount);
    }
}
