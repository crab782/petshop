package com.petshop.controller.api;

import com.petshop.dto.*;
import com.petshop.entity.Category;
import com.petshop.entity.PetType;
import com.petshop.entity.TradeMode;
import com.petshop.entity.DeliveryMethod;
import com.petshop.entity.PetService;
import com.petshop.entity.Merchant;
import com.petshop.entity.Product;
import com.petshop.service.AdminCategoryService;
import com.petshop.service.PetTypeService;
import com.petshop.service.TradeModeService;
import com.petshop.service.DeliveryMethodService;
import com.petshop.service.PetServiceService;
import com.petshop.service.MerchantService;
import com.petshop.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public")
@Tag(name = "公共API", description = "无需认证的公共接口")
public class PublicApiController {
    @Autowired
    private PetServiceService serviceService;
    @Autowired
    private MerchantService merchantService;
    @Autowired
    private ProductService productService;
    @Autowired
    private AdminCategoryService adminCategoryService;
    @Autowired
    private PetTypeService petTypeService;
    @Autowired
    private TradeModeService tradeModeService;
    @Autowired
    private DeliveryMethodService deliveryMethodService;

    @Operation(summary = "获取所有服务", description = "获取所有可用的宠物服务列表")
    @GetMapping("/services")
    public ResponseEntity<List<PetService>> getServices() {
        List<PetService> services = serviceService.findAll();
        return ResponseEntity.ok(services);
    }

    @Operation(summary = "获取服务详情", description = "根据 ID 获取指定服务的详细信息")
    @GetMapping("/services/{id}")
    public ResponseEntity<PetService> getService(@PathVariable Integer id) {
        PetService service = serviceService.findById(id);
        if (service == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(service);
    }

    @Operation(summary = "获取所有商家", description = "获取所有已审核通过的商家列表")
    @GetMapping("/merchants")
    public ResponseEntity<List<Merchant>> getMerchants() {
        List<Merchant> merchants = merchantService.findAll();
        merchants = merchants.stream()
                .filter(merchant -> "approved".equals(merchant.getStatus()))
                .toList();
        return ResponseEntity.ok(merchants);
    }

    @Operation(summary = "获取商家详情", description = "根据ID获取指定商家的详细信息")
    @GetMapping("/merchants/{id}")
    public ResponseEntity<Merchant> getMerchant(@PathVariable Integer id) {
        Merchant merchant = merchantService.findById(id);
        if (merchant == null || !"approved".equals(merchant.getStatus())) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(merchant);
    }

    @Operation(summary = "获取商家服务", description = "根据商家 ID 获取该商家提供的所有服务")
    @GetMapping("/merchants/{id}/services")
    public ResponseEntity<List<PetService>> getMerchantServices(@PathVariable Integer id) {
        Merchant merchant = merchantService.findById(id);
        if (merchant == null || !"approved".equals(merchant.getStatus())) {
            return ResponseEntity.notFound().build();
        }
        List<PetService> services = serviceService.findByMerchantId(id);
        return ResponseEntity.ok(services);
    }

    @Operation(summary = "获取商家商品", description = "根据商家ID获取该商家销售的所有商品")
    @GetMapping("/merchants/{id}/products")
    public ResponseEntity<List<Product>> getMerchantProducts(@PathVariable Integer id) {
        Merchant merchant = merchantService.findById(id);
        if (merchant == null || !"approved".equals(merchant.getStatus())) {
            return ResponseEntity.notFound().build();
        }
        List<Product> products = productService.findByMerchantIdAndStatus(id, "enabled");
        return ResponseEntity.ok(products);
    }

    @Operation(summary = "获取商品详情", description = "根据ID获取指定商品的详细信息")
    @GetMapping("/products/{id}")
    public ResponseEntity<Product> getProduct(@PathVariable Integer id) {
        Product product = productService.findById(id);
        if (product == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(product);
    }

    @Operation(summary = "获取商品列表", description = "获取所有已启用的商品列表")
    @GetMapping("/products")
    public ResponseEntity<List<Product>> getProducts(
            @RequestParam(required = false) String petType,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "10") int limit) {
        List<Product> products = productService.findByStatus("enabled");
        
        if (petType != null && !petType.isEmpty()) {
            products = products.stream()
                    .filter(p -> petType.equals(p.getPetType()))
                    .toList();
        }
        
        if (category != null && !category.isEmpty()) {
            products = products.stream()
                    .filter(p -> category.equals(p.getCategory()))
                    .toList();
        }
        
        if (products.size() > limit) {
            products = products.subList(0, limit);
        }
        
        return ResponseEntity.ok(products);
    }

    @Operation(summary = "获取分类树", description = "获取已启用的分类树结构（公共）")
    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<CategoryDTO>>> getCategories() {
        List<CategoryDTO> categoryTree = adminCategoryService.getCategoryTree(true);
        return ResponseEntity.ok(ApiResponse.success(categoryTree));
    }

    @Operation(summary = "获取宠物类型列表", description = "获取已启用的宠物类型列表（公共）")
    @GetMapping("/pet-types")
    public ResponseEntity<ApiResponse<List<PetTypeDTO>>> getPetTypes() {
        List<PetType> petTypes = petTypeService.findActive();
        List<PetTypeDTO> dtos = petTypes.stream()
                .map(this::convertPetTypeToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    @Operation(summary = "获取交易模式列表", description = "获取已启用的交易模式列表（公共）")
    @GetMapping("/trade-modes")
    public ResponseEntity<ApiResponse<List<TradeModeDTO>>> getTradeModes() {
        List<TradeMode> tradeModes = tradeModeService.findByStatus(true);
        List<TradeModeDTO> dtos = tradeModes.stream()
                .map(this::convertTradeModeToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    @Operation(summary = "获取配送方式列表", description = "获取已启用的配送方式列表（公共）")
    @GetMapping("/delivery-methods")
    public ResponseEntity<ApiResponse<List<DeliveryMethodDTO>>> getDeliveryMethods() {
        List<DeliveryMethod> deliveryMethods = deliveryMethodService.findByStatus(true);
        List<DeliveryMethodDTO> dtos = deliveryMethods.stream()
                .map(this::convertDeliveryMethodToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    private PetTypeDTO convertPetTypeToDTO(PetType petType) {
        PetTypeDTO dto = new PetTypeDTO();
        BeanUtils.copyProperties(petType, dto);
        return dto;
    }

    private TradeModeDTO convertTradeModeToDTO(TradeMode tradeMode) {
        TradeModeDTO dto = new TradeModeDTO();
        BeanUtils.copyProperties(tradeMode, dto);
        return dto;
    }

    private DeliveryMethodDTO convertDeliveryMethodToDTO(DeliveryMethod deliveryMethod) {
        DeliveryMethodDTO dto = new DeliveryMethodDTO();
        BeanUtils.copyProperties(deliveryMethod, dto);
        return dto;
    }
}
