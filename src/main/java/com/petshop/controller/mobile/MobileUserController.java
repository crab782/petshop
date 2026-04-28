package com.petshop.controller.mobile;

import com.petshop.dto.*;
import com.petshop.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mobile/user")
@Tag(name = "移动端-用户管理", description = "移动端用户相关接口")
public class MobileUserController {

    @Autowired
    private UserService userService;

    @Operation(summary = "获取个人信息", description = "获取当前用户个人信息")
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserDTO>> getProfile() {
        try {
            UserDTO user = userService.getCurrentUser();
            return ResponseEntity.ok(ApiResponse.success("获取成功", user));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取个人信息失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "更新个人信息", description = "更新当前用户个人信息")
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserDTO>> updateProfile(@RequestBody UserDTO userDTO) {
        try {
            UserDTO user = userService.updateCurrentUser(userDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", user));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新个人信息失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "上传头像", description = "上传用户头像")
    @PostMapping("/upload-avatar")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadAvatar(
            @RequestParam("file") MultipartFile file) {
        try {
            String url = userService.uploadAvatar(file);
            Map<String, String> result = Map.of("url", url);
            return ResponseEntity.ok(ApiResponse.success("上传成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "上传头像失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取宠物列表", description = "获取当前用户的宠物列表")
    @GetMapping("/pets")
    public ResponseEntity<ApiResponse<List<PetDTO>>> getPets() {
        try {
            List<PetDTO> pets = userService.getPets();
            return ResponseEntity.ok(ApiResponse.success("获取成功", pets));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取宠物列表失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "添加宠物", description = "添加新宠物")
    @PostMapping("/pets")
    public ResponseEntity<ApiResponse<PetDTO>> addPet(@RequestBody PetDTO petDTO) {
        try {
            PetDTO pet = userService.addPet(petDTO);
            return ResponseEntity.ok(ApiResponse.success("添加成功", pet));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "添加宠物失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "更新宠物", description = "更新宠物信息")
    @PutMapping("/pets/{id}")
    public ResponseEntity<ApiResponse<PetDTO>> updatePet(
            @PathVariable Long id,
            @RequestBody PetDTO petDTO) {
        try {
            PetDTO pet = userService.updatePet(id, petDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", pet));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新宠物失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "删除宠物", description = "删除宠物")
    @DeleteMapping("/pets/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePet(@PathVariable Long id) {
        try {
            userService.deletePet(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "删除宠物失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取地址列表", description = "获取当前用户的地址列表")
    @GetMapping("/addresses")
    public ResponseEntity<ApiResponse<List<AddressDTO>>> getAddresses() {
        try {
            List<AddressDTO> addresses = userService.getAddresses();
            return ResponseEntity.ok(ApiResponse.success("获取成功", addresses));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取地址列表失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "添加地址", description = "添加新地址")
    @PostMapping("/addresses")
    public ResponseEntity<ApiResponse<AddressDTO>> addAddress(@RequestBody AddressDTO addressDTO) {
        try {
            AddressDTO address = userService.addAddress(addressDTO);
            return ResponseEntity.ok(ApiResponse.success("添加成功", address));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "添加地址失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "更新地址", description = "更新地址信息")
    @PutMapping("/addresses/{id}")
    public ResponseEntity<ApiResponse<AddressDTO>> updateAddress(
            @PathVariable Long id,
            @RequestBody AddressDTO addressDTO) {
        try {
            AddressDTO address = userService.updateAddress(id, addressDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", address));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新地址失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "删除地址", description = "删除地址")
    @DeleteMapping("/addresses/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(@PathVariable Long id) {
        try {
            userService.deleteAddress(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "删除地址失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "设置默认地址", description = "设置默认地址")
    @PostMapping("/addresses/set-default")
    public ResponseEntity<ApiResponse<Void>> setDefaultAddress(@RequestBody Map<String, Long> request) {
        try {
            Long id = request.get("id");
            userService.setDefaultAddress(id);
            return ResponseEntity.ok(ApiResponse.success("设置成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "设置默认地址失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取收藏列表", description = "获取收藏的服务列表")
    @GetMapping("/favorites")
    public ResponseEntity<ApiResponse<List<FavoriteServiceDTO>>> getFavorites() {
        try {
            List<FavoriteServiceDTO> favorites = userService.getFavorites();
            return ResponseEntity.ok(ApiResponse.success("获取成功", favorites));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取收藏列表失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "添加收藏", description = "收藏服务")
    @PostMapping("/favorites")
    public ResponseEntity<ApiResponse<Void>> addFavorite(@RequestBody Map<String, Long> request) {
        try {
            Long serviceId = request.get("serviceId");
            userService.addFavorite(serviceId);
            return ResponseEntity.ok(ApiResponse.success("收藏成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "收藏失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "取消收藏", description = "取消收藏服务")
    @DeleteMapping("/favorites")
    public ResponseEntity<ApiResponse<Void>> removeFavorite(@RequestBody Map<String, Long> request) {
        try {
            Long serviceId = request.get("serviceId");
            userService.removeFavorite(serviceId);
            return ResponseEntity.ok(ApiResponse.success("取消收藏成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "取消收藏失败: " + e.getMessage()));
        }
    }
}
