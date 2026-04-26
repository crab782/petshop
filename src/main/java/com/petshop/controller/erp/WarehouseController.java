package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.warehouse.*;
import com.petshop.service.erp.warehouse.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 仓储管理 Controller
 */
@RestController
@RequestMapping("/api/merchant/erp/warehouse")
@PreAuthorize("hasRole('MERCHANT')")
public class WarehouseController {

    @Autowired
    private WarehouseService warehouseService;

    @Autowired
    private WarehouseLocationService warehouseLocationService;

    @Autowired
    private WarehouseStaffService warehouseStaffService;

    @Autowired
    private ColdChainService coldChainService;

    // ==================== 仓库管理 ====================

    /**
     * 查询仓库列表
     */
    @GetMapping("/list")
    public ApiResponse<List<Warehouse>> getWarehouseList(@RequestParam Integer merchantId) {
        return warehouseService.getWarehouseList(merchantId);
    }

    /**
     * 查询仓库详情
     */
    @GetMapping("/{id}")
    public ApiResponse<Warehouse> getWarehouseDetail(@PathVariable Integer id) {
        return warehouseService.getWarehouseDetail(id);
    }

    /**
     * 创建仓库
     */
    @PostMapping("/create")
    public ApiResponse<Warehouse> createWarehouse(@RequestBody Warehouse warehouse) {
        return warehouseService.createWarehouse(warehouse);
    }

    /**
     * 更新仓库
     */
    @PutMapping("/update")
    public ApiResponse<Warehouse> updateWarehouse(@RequestBody Warehouse warehouse) {
        return warehouseService.updateWarehouse(warehouse);
    }

    /**
     * 删除仓库
     */
    @DeleteMapping("/{id}")
    public ApiResponse<String> deleteWarehouse(@PathVariable Integer id) {
        return warehouseService.deleteWarehouse(id);
    }

    // ==================== 库位管理 ====================

    /**
     * 查询库位列表
     */
    @GetMapping("/location/list")
    public ApiResponse<List<WarehouseLocation>> getLocationList(@RequestParam Integer warehouseId) {
        return warehouseLocationService.getLocationList(warehouseId);
    }

    /**
     * 查询库位详情
     */
    @GetMapping("/location/{id}")
    public ApiResponse<WarehouseLocation> getLocationDetail(@PathVariable Integer id) {
        return warehouseLocationService.getLocationDetail(id);
    }

    /**
     * 创建库位
     */
    @PostMapping("/location/create")
    public ApiResponse<WarehouseLocation> createLocation(@RequestBody WarehouseLocation location) {
        return warehouseLocationService.createLocation(location);
    }

    /**
     * 更新库位
     */
    @PutMapping("/location/update")
    public ApiResponse<WarehouseLocation> updateLocation(@RequestBody WarehouseLocation location) {
        return warehouseLocationService.updateLocation(location);
    }

    // ==================== 仓储人员管理 ====================

    /**
     * 查询人员列表
     */
    @GetMapping("/staff/list")
    public ApiResponse<List<WarehouseStaff>> getStaffList(@RequestParam Integer warehouseId) {
        return warehouseStaffService.getStaffList(warehouseId);
    }

    /**
     * 查询人员详情
     */
    @GetMapping("/staff/{id}")
    public ApiResponse<WarehouseStaff> getStaffDetail(@PathVariable Integer id) {
        return warehouseStaffService.getStaffDetail(id);
    }

    /**
     * 创建人员
     */
    @PostMapping("/staff/create")
    public ApiResponse<WarehouseStaff> createStaff(@RequestBody WarehouseStaff staff) {
        return warehouseStaffService.createStaff(staff);
    }

    /**
     * 更新人员
     */
    @PutMapping("/staff/update")
    public ApiResponse<WarehouseStaff> updateStaff(@RequestBody WarehouseStaff staff) {
        return warehouseStaffService.updateStaff(staff);
    }

    // ==================== 冷链温度监控 ====================

    /**
     * 记录温度
     */
    @PostMapping("/cold-chain/record")
    public ApiResponse<String> recordTemperature(@RequestBody ColdChainRecord record) {
        return coldChainService.recordTemperature(record);
    }

    /**
     * 查询温度记录
     */
    @GetMapping("/cold-chain/records")
    public ApiResponse<List<ColdChainRecord>> getTemperatureRecords(
            @RequestParam Integer warehouseId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return coldChainService.getTemperatureRecords(warehouseId, startDate, endDate);
    }

    /**
     * 查询温度异常记录
     */
    @GetMapping("/cold-chain/alerts")
    public ApiResponse<List<ColdChainRecord>> getTemperatureAlerts(
            @RequestParam Integer warehouseId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        return coldChainService.getTemperatureAlerts(warehouseId, startDate, endDate);
    }
}
