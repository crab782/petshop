package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.*;
import com.petshop.entity.Merchant;
import com.petshop.entity.pms.PmsServiceItem;
import com.petshop.entity.pms.PmsServicePackage;
import com.petshop.entity.pms.PmsServiceProcess;
import com.petshop.entity.pms.PmsServiceStandard;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.mapper.MerchantMapper;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.pms.PmsServiceItemService;
import com.petshop.service.pms.PmsServicePackageService;
import com.petshop.service.pms.PmsServiceProcessService;
import com.petshop.service.pms.PmsServiceStandardService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import java.util.ArrayList;
import java.util.List;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/merchant/pms")
@Tag(name = "商家 PMS 服务项目管理", description = "商家 PMS 系统服务项目管理相关接口")
@Slf4j
public class PmsServiceItemController {

    @Autowired
    private PmsServiceItemService pmsServiceItemService;

    @Autowired
    private PmsServiceProcessService pmsServiceProcessService;

    @Autowired
    private PmsServiceStandardService pmsServiceStandardService;

    @Autowired
    private PmsServicePackageService pmsServicePackageService;

    @Autowired
    private MerchantMapper merchantMapper;

    private Merchant getCurrentMerchant() {
        org.springframework.security.core.Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String phone;
        if (authentication.getPrincipal() instanceof UserDetails) {
            phone = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            phone = authentication.getPrincipal().toString();
        }
        Merchant merchant = merchantMapper.selectOne(new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone));
        if (merchant == null) {
            throw new UnauthorizedException("商家不存在");
        }
        return merchant;
    }

    // ==================== 服务项目 API ====================

    @Operation(summary = "获取服务项目列表", description = "获取当前商家的所有服务项目")
    @GetMapping("/service-items")
    @RequirePermission(value = {"pms:service-item:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<PmsServiceItem>>> getServiceItems(
            @RequestParam(required = false) Integer status) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("获取服务项目列表：merchantId={}", merchant.getId());

            List<PmsServiceItem> serviceItems;
            if (status != null) {
                serviceItems = pmsServiceItemService.findByMerchantIdAndStatus(merchant.getId(), status);
            } else {
                serviceItems = pmsServiceItemService.findByMerchantId(merchant.getId());
            }

            return ResponseEntity.ok(ApiResponse.success(serviceItems));
        } catch (Exception e) {
            log.error("获取服务项目列表失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务项目列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取服务项目详情", description = "根据服务项目 ID 获取详细信息")
    @GetMapping("/service-items/{id}")
    @RequirePermission(value = {"pms:service-item:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<PmsServiceItem>> getServiceItemDetail(@PathVariable Integer id) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("获取服务项目详情：id={}, merchantId={}", id, merchant.getId());

            PmsServiceItem serviceItem = pmsServiceItemService.findByIdWithMerchant(id);
            if (serviceItem == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务项目不存在"));
            }

            if (!serviceItem.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权访问其他商家的服务项目"));
            }

            return ResponseEntity.ok(ApiResponse.success(serviceItem));
        } catch (Exception e) {
            log.error("获取服务项目详情失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务项目详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建服务项目", description = "创建新的服务项目")
    @PostMapping("/service-items")
    @RequirePermission(value = {"pms:service-item:create"}, roles = {"owner", "manager"})
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponse<Map<String, Object>>> createServiceItem(
            @RequestBody ServiceItemCreateRequest request) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("创建服务项目：merchantId={}, name={}", merchant.getId(), request.getName());

            PmsServiceItem serviceItem = pmsServiceItemService.create(request, merchant.getId());

            Map<String, Object> response = new HashMap<>();
            response.put("id", serviceItem.getId());
            response.put("name", serviceItem.getName());
            response.put("code", serviceItem.getCode());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("服务项目创建成功", response));
        } catch (BadRequestException e) {
            log.error("创建服务项目失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("创建服务项目异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建服务项目失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新服务项目", description = "修改服务项目的信息")
    @PutMapping("/service-items/{id}")
    @RequirePermission(value = {"pms:service-item:edit"}, roles = {"owner", "manager"})
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponse<PmsServiceItem>> updateServiceItem(
            @PathVariable Integer id,
            @RequestBody ServiceItemUpdateRequest request) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("更新服务项目：id={}, merchantId={}", id, merchant.getId());

            PmsServiceItem serviceItem = pmsServiceItemService.update(id, request, merchant.getId());
            return ResponseEntity.ok(ApiResponse.success("服务项目更新成功", serviceItem));
        } catch (BadRequestException e) {
            log.error("更新服务项目失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("更新服务项目异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新服务项目失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除服务项目", description = "根据 ID 删除服务项目")
    @DeleteMapping("/service-items/{id}")
    @RequirePermission(value = {"pms:service-item:delete"}, roles = {"owner"})
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponse<Void>> deleteServiceItem(@PathVariable Integer id) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("删除服务项目：id={}, merchantId={}", id, merchant.getId());

            pmsServiceItemService.delete(id, merchant.getId());
            return ResponseEntity.ok(ApiResponse.success("服务项目删除成功", null));
        } catch (BadRequestException e) {
            log.error("删除服务项目失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("删除服务项目异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除服务项目失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量更新服务项目状态", description = "批量启用/禁用服务项目")
    @PutMapping("/service-items/batch/status")
    @RequirePermission(value = {"pms:service-item:edit"}, roles = {"owner", "manager"})
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchUpdateServiceItemsStatus(
            @RequestBody Map<String, Object> request) {
        try {
            Merchant merchant = getCurrentMerchant();
            @SuppressWarnings("unchecked")
            List<Integer> ids = (List<Integer>) request.get("ids");
            Integer status = (Integer) request.get("status");

            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"));
            }

            if (status == null || (status != 0 && status != 1)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "状态值无效，只能是 0 或 1"));
            }

            int updatedCount = pmsServiceItemService.batchUpdateStatus(ids, status, merchant.getId());
            Map<String, Object> result = new HashMap<>();
            result.put("updatedCount", updatedCount);
            result.put("requestedCount", ids.size());

            return ResponseEntity.ok(ApiResponse.success("批量更新服务项目状态成功", result));
        } catch (Exception e) {
            log.error("批量更新服务项目状态失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量更新服务项目状态失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除服务项目", description = "批量删除服务项目")
    @DeleteMapping("/service-items/batch")
    @RequirePermission(value = {"pms:service-item:delete"}, roles = {"owner"})
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchDeleteServiceItems(
            @RequestBody Map<String, Object> request) {
        try {
            Merchant merchant = getCurrentMerchant();
            @SuppressWarnings("unchecked")
            List<Integer> ids = (List<Integer>) request.get("ids");

            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务项目 ID 列表不能为空"));
            }

            pmsServiceItemService.batchDelete(ids, merchant.getId());
            Map<String, Object> result = new HashMap<>();
            result.put("deletedCount", ids.size());
            result.put("ids", ids);

            return ResponseEntity.ok(ApiResponse.success("批量删除服务项目成功", result));
        } catch (BadRequestException e) {
            log.error("批量删除服务项目失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("批量删除服务项目异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除服务项目失败：" + e.getMessage()));
        }
    }

    // ==================== 服务流程 API ====================

    @Operation(summary = "获取服务流程列表", description = "获取当前商家的所有服务流程")
    @GetMapping("/service-processes")
    @RequirePermission(value = {"pms:service-process:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<PmsServiceProcess>>> getServiceProcesses(
            @RequestParam(required = false) Integer serviceItemId) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("获取服务流程列表：merchantId={}, serviceItemId={}", merchant.getId(), serviceItemId);

            List<PmsServiceProcess> processes = new ArrayList<>();
            if (serviceItemId != null) {
                processes = pmsServiceProcessService.listByServiceItemId(serviceItemId);
            } else {
                processes = pmsServiceProcessService.listByMerchantId(merchant.getId());
            }

            return ResponseEntity.ok(ApiResponse.success(processes));
        } catch (Exception e) {
            log.error("获取服务流程列表失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务流程列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "添加服务流程", description = "为服务项目添加服务流程")
    @PostMapping("/service-items/{id}/processes")
    @RequirePermission(value = {"pms:service-process:create"}, roles = {"owner", "manager"})
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponse<PmsServiceProcess>> addServiceProcess(
            @PathVariable Integer id,
            @RequestBody ServiceProcessCreateRequest request) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("添加服务流程：serviceItemId={}, merchantId={}", id, merchant.getId());

            PmsServiceItem serviceItem = pmsServiceItemService.findByIdWithMerchant(id);
            if (serviceItem == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务项目不存在"));
            }

            if (!serviceItem.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此服务项目"));
            }

            PmsServiceProcess process = new PmsServiceProcess();
            process.setServiceItemId(id);
            process.setMerchantId(merchant.getId());
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("服务流程添加成功", process));
        } catch (BadRequestException e) {
            log.error("添加服务流程失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("添加服务流程异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加服务流程失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新服务标准", description = "更新服务项目的服务标准")
    @PutMapping("/service-items/{id}/standards")
    @RequirePermission(value = {"pms:service-standard:edit"}, roles = {"owner", "manager"})
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponse<PmsServiceStandard>> updateServiceStandard(
            @PathVariable Integer id,
            @RequestBody ServiceStandardUpdateRequest request) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("更新服务标准：serviceItemId={}, merchantId={}", id, merchant.getId());

            PmsServiceItem serviceItem = pmsServiceItemService.findByIdWithMerchant(id);
            if (serviceItem == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务项目不存在"));
            }

            if (!serviceItem.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此服务项目"));
            }

            List<PmsServiceStandard> standards = pmsServiceStandardService.listByServiceItemId(id);
            PmsServiceStandard standard;
            if (standards != null && !standards.isEmpty()) {
                ServiceStandardRequest standardRequest = new ServiceStandardRequest();
                standard = pmsServiceStandardService.update(standards.get(0).getId(), standardRequest);
            } else {
                ServiceStandardRequest standardRequest = new ServiceStandardRequest();
                standard = pmsServiceStandardService.create(standardRequest, merchant.getId());
            }

            return ResponseEntity.ok(ApiResponse.success("服务标准更新成功", standard));
        } catch (BadRequestException e) {
            log.error("更新服务标准失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("更新服务标准异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新服务标准失败：" + e.getMessage()));
        }
    }

    // ==================== 服务套餐 API ====================

    @Operation(summary = "获取服务套餐列表", description = "获取当前商家的所有服务套餐")
    @GetMapping("/service-packages")
    @RequirePermission(value = {"pms:service-package:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<PmsServicePackage>>> getServicePackages() {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("获取服务套餐列表：merchantId={}", merchant.getId());

            List<PmsServicePackage> packages = pmsServicePackageService.findByMerchantId(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(packages));
        } catch (Exception e) {
            log.error("获取服务套餐列表失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务套餐列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建服务套餐", description = "创建新的服务套餐")
    @PostMapping("/service-packages")
    @RequirePermission(value = {"pms:service-package:create"}, roles = {"owner", "manager"})
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponse<Map<String, Object>>> createServicePackage(
            @RequestBody ServicePackageCreateRequest request) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("创建服务套餐：merchantId={}, name={}", merchant.getId(), request.getName());

            PmsServicePackage pkg = pmsServicePackageService.create(request, merchant.getId());

            Map<String, Object> response = new HashMap<>();
            response.put("id", pkg.getId());
            response.put("name", pkg.getName());
            response.put("packagePrice", pkg.getPackagePrice());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("服务套餐创建成功", response));
        } catch (BadRequestException e) {
            log.error("创建服务套餐失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("创建服务套餐异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建服务套餐失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新服务套餐", description = "修改服务套餐的信息")
    @PutMapping("/service-packages/{id}")
    @RequirePermission(value = {"pms:service-package:edit"}, roles = {"owner", "manager"})
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponse<PmsServicePackage>> updateServicePackage(
            @PathVariable Integer id,
            @RequestBody ServicePackageUpdateRequest request) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("更新服务套餐：id={}, merchantId={}", id, merchant.getId());

            PmsServicePackage pkg = pmsServicePackageService.update(id, request, merchant.getId());
            return ResponseEntity.ok(ApiResponse.success("服务套餐更新成功", pkg));
        } catch (BadRequestException e) {
            log.error("更新服务套餐失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("更新服务套餐异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新服务套餐失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除服务套餐", description = "根据 ID 删除服务套餐")
    @DeleteMapping("/service-packages/{id}")
    @RequirePermission(value = {"pms:service-package:delete"}, roles = {"owner"})
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponse<Void>> deleteServicePackage(@PathVariable Integer id) {
        try {
            Merchant merchant = getCurrentMerchant();
            log.info("删除服务套餐：id={}, merchantId={}", id, merchant.getId());

            pmsServicePackageService.delete(id, merchant.getId());
            return ResponseEntity.ok(ApiResponse.success("服务套餐删除成功", null));
        } catch (BadRequestException e) {
            log.error("删除服务套餐失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("删除服务套餐异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除服务套餐失败：" + e.getMessage()));
        }
    }
}
