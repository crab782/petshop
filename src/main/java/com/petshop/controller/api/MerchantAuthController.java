package com.petshop.controller.api;

import com.petshop.dto.*;
import com.petshop.service.AuthService;
import com.petshop.service.MerchantUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth/merchant")
@Tag(name = "商家认证管理", description = "商家和商家员工认证相关接口")
public class MerchantAuthController {

    private static final Logger log = LoggerFactory.getLogger(MerchantAuthController.class);

    @Autowired
    private AuthService authService;

    @Autowired
    private MerchantUserService merchantUserService;

    @Operation(summary = "商家登录", description = "商家使用手机号/邮箱和密码登录，支持 merchant 表和 merchant_user 表")
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<MerchantLoginResponse>> merchantLogin(@RequestBody MerchantLoginRequest request) {
        try {
            log.info("商家登录请求：loginIdentifier={}", request.getLoginIdentifier());
            
            String loginIdentifier = request.getLoginIdentifier();
            if (loginIdentifier == null || loginIdentifier.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手机号或邮箱不能为空"));
            }
            if (request.getPassword() == null || request.getPassword().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "密码不能为空"));
            }

            MerchantLoginResponse response = authService.merchantLoginWithEmployee(request);
            return ResponseEntity.ok(ApiResponse.success("登录成功", response));
        } catch (RuntimeException e) {
            log.error("商家登录失败：{}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            log.error("商家登录异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "登录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "商家员工登录", description = "商家员工使用手机号和密码登录")
    @PostMapping("/staff/login")
    public ResponseEntity<ApiResponse<MerchantLoginResponse>> staffLogin(@RequestBody MerchantLoginRequest request) {
        try {
            log.info("商家员工登录请求：phone={}", request.getLoginIdentifier());
            
            String loginIdentifier = request.getLoginIdentifier();
            if (loginIdentifier == null || loginIdentifier.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手机号不能为空"));
            }
            if (request.getPassword() == null || request.getPassword().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "密码不能为空"));
            }

            MerchantLoginResponse response = authService.merchantStaffLogin(request);
            return ResponseEntity.ok(ApiResponse.success("登录成功", response));
        } catch (RuntimeException e) {
            log.error("商家员工登录失败：{}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            log.error("商家员工登录异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "登录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "商家注册", description = "注册新商家账号，手机号必填且唯一")
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String, String>>> merchantRegister(@RequestBody MerchantRegisterRequest request) {
        try {
            log.info("商家注册请求：phone={}", request.getPhone());
            
            if (request.getPhone() == null || request.getPhone().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手机号不能为空"));
            }
            if (request.getPassword() == null || request.getPassword().length() < 6) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "密码长度至少 6 位"));
            }

            Map<String, String> response = authService.merchantRegister(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("注册成功，等待审核", response));
        } catch (RuntimeException e) {
            log.error("商家注册失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("商家注册异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "注册失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "商家注册员工账号", description = "商家店主为员工注册账号，只有店主可以操作")
    @PostMapping("/staff/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> staffRegister(@RequestBody EmployeeRegisterRequest request) {
        try {
            log.info("商家员工注册请求：phone={}, merchantId={}", request.getPhone(), request.getMerchantId());
            
            if (request.getMerchantId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "商家 ID 不能为空"));
            }
            if (request.getPhone() == null || request.getPhone().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手机号不能为空"));
            }
            if (request.getPassword() == null || request.getPassword().length() < 6) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "密码长度至少 6 位"));
            }
            if (!request.getPassword().equals(request.getConfirmPassword())) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "两次输入的密码不一致"));
            }

            Map<String, Object> response = authService.registerEmployee(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("员工账号注册成功", response));
        } catch (RuntimeException e) {
            log.error("商家员工注册失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("商家员工注册异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "注册失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取当前商家信息", description = "获取已登录商家的详细信息")
    @GetMapping("/userinfo")
    public ResponseEntity<ApiResponse<MerchantLoginResponse.MerchantUserDTO>> getMerchantUserInfo() {
        try {
            MerchantLoginResponse.MerchantUserDTO user = authService.getCurrentMerchantUser();
            return ResponseEntity.ok(ApiResponse.success(user));
        } catch (RuntimeException e) {
            log.error("获取商家信息失败：{}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            log.error("获取商家信息异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取信息失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "商家登出", description = "商家退出登录")
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> logout() {
        try {
            authService.logout();
            Map<String, Boolean> result = new HashMap<>();
            result.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("退出登录成功", result));
        } catch (Exception e) {
            log.error("商家登出失败：{}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "退出登录失败：" + e.getMessage()));
        }
    }
}
