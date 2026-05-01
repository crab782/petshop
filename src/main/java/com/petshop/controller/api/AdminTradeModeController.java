package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.TradeModeDTO;
import com.petshop.entity.TradeMode;
import com.petshop.service.TradeModeService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/trade-modes")
@PreAuthorize("hasRole('ADMIN')")
public class AdminTradeModeController {
    
    @Autowired
    private TradeModeService tradeModeService;
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<TradeModeDTO>>> getAllTradeModes() {
        List<TradeMode> tradeModes = tradeModeService.findAll();
        List<TradeModeDTO> dtos = tradeModes.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("交易模式名称不能为空", dtos));
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<TradeModeDTO>> createTradeMode(@RequestBody TradeMode tradeMode) {
        if (tradeMode.getName() == null || tradeMode.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400));
        }
        
        TradeMode created = tradeModeService.create(tradeMode);
        TradeModeDTO dto = convertToDTO(created);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("交易模式创建成功", dto));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TradeModeDTO>> updateTradeMode(
            @PathVariable Integer id,
            @RequestBody TradeMode tradeMode) {
        TradeMode existing = tradeModeService.findById(id);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "交易模式不存在"));
        }
        
        tradeMode.setId(id);
        TradeMode updated = tradeModeService.update(tradeMode);
        TradeModeDTO dto = convertToDTO(updated);
        return ResponseEntity.ok(ApiResponse.success("交易模式更新成功", dto));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTradeMode(@PathVariable Integer id) {
        TradeMode existing = tradeModeService.findById(id);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "交易模式不存在"));
        }
        
        tradeModeService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("交易模式删除成功", null));
    }
    
    @PutMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<TradeModeDTO>> toggleTradeMode(@PathVariable Integer id) {
        TradeMode existing = tradeModeService.findById(id);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "交易模式不存在"));
        }
        
        TradeMode updated = tradeModeService.toggleStatus(id);
        TradeModeDTO dto = convertToDTO(updated);
        return ResponseEntity.ok(ApiResponse.success("交易模式状态更新成功", dto));
    }
    
    private TradeModeDTO convertToDTO(TradeMode tradeMode) {
        TradeModeDTO dto = new TradeModeDTO();
        BeanUtils.copyProperties(tradeMode, dto);
        return dto;
    }
}
