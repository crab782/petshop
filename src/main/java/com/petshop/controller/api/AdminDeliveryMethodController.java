package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.DeliveryMethodDTO;
import com.petshop.entity.DeliveryMethod;
import com.petshop.service.DeliveryMethodService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/delivery-methods")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDeliveryMethodController {
    
    @Autowired
    private DeliveryMethodService deliveryMethodService;
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<DeliveryMethodDTO>>> getAllDeliveryMethods() {
        List<DeliveryMethod> deliveryMethods = deliveryMethodService.findAll();
        List<DeliveryMethodDTO> dtos = deliveryMethods.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<DeliveryMethodDTO>> createDeliveryMethod(@RequestBody DeliveryMethod deliveryMethod) {
        if (deliveryMethod.getName() == null || deliveryMethod.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "配送方式名称不能为空"));
        }
        
        DeliveryMethod created = deliveryMethodService.create(deliveryMethod);
        DeliveryMethodDTO dto = convertToDTO(created);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("配送方式创建成功", dto));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<DeliveryMethodDTO>> updateDeliveryMethod(
            @PathVariable Integer id,
            @RequestBody DeliveryMethod deliveryMethod) {
        DeliveryMethod existing = deliveryMethodService.findById(id);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "配送方式不存在"));
        }
        
        deliveryMethod.setId(id);
        DeliveryMethod updated = deliveryMethodService.update(deliveryMethod);
        DeliveryMethodDTO dto = convertToDTO(updated);
        return ResponseEntity.ok(ApiResponse.success("配送方式更新成功", dto));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteDeliveryMethod(@PathVariable Integer id) {
        DeliveryMethod existing = deliveryMethodService.findById(id);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "配送方式不存在"));
        }
        
        deliveryMethodService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("配送方式删除成功", null));
    }
    
    @PutMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<DeliveryMethodDTO>> toggleDeliveryMethod(@PathVariable Integer id) {
        DeliveryMethod existing = deliveryMethodService.findById(id);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "配送方式不存在"));
        }
        
        DeliveryMethod updated = deliveryMethodService.toggleStatus(id);
        DeliveryMethodDTO dto = convertToDTO(updated);
        return ResponseEntity.ok(ApiResponse.success("配送方式状态更新成功", dto));
    }
    
    private DeliveryMethodDTO convertToDTO(DeliveryMethod deliveryMethod) {
        DeliveryMethodDTO dto = new DeliveryMethodDTO();
        BeanUtils.copyProperties(deliveryMethod, dto);
        return dto;
    }
}
