package com.petshop.controller.mobile;

import com.petshop.dto.*;
import com.petshop.service.AuthService;
import com.petshop.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/mobile/auth")
@Tag(name = "移动端-认证管理", description = "移动端用户认证相关接口")
public class MobileAuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserService userService;

    @Operation(summary = "手机号验证码登录", description = "使用手机号和验证码登录")
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@RequestBody Map<String, String> request) {
        try {
            String phone = request.get("phone");
            String code = request.get("code");
            String username = request.get("username");
            String password = request.get("password");
            String loginType = request.get("loginType");

            if ("phone".equals(loginType)) {
                if (phone == null || phone.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "手机号不能为空"));
                }
                if (code == null || code.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "验证码不能为空"));
                }
                LoginResponse response = authService.loginByPhone(phone, code);
                return ResponseEntity.ok(ApiResponse.success("登录成功", response));
            } else if ("password".equals(loginType)) {
                if (username == null || username.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "用户名不能为空"));
                }
                if (password == null || password.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "密码不能为空"));
                }
                LoginRequest loginRequest = new LoginRequest();
                loginRequest.setLoginIdentifier(username);
                loginRequest.setPassword(password);
                LoginResponse response = authService.login(loginRequest);
                return ResponseEntity.ok(ApiResponse.success("登录成功", response));
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "不支持的登录方式"));
            }
        } catch (RuntimeException e) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "登录失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "微信登录", description = "使用微信授权登录")
    @PostMapping("/wechat")
    public ResponseEntity<ApiResponse<LoginResponse>> wechatLogin(@RequestBody Map<String, String> request) {
        try {
            String code = request.get("code");
            if (code == null || code.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "微信授权码不能为空"));
            }
            LoginResponse response = authService.loginByWechat(code);
            return ResponseEntity.ok(ApiResponse.success("登录成功", response));
        } catch (RuntimeException e) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error(401, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "微信登录失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "发送验证码", description = "发送手机验证码")
    @PostMapping("/send-code")
    public ResponseEntity<ApiResponse<Void>> sendSmsCode(@RequestBody Map<String, String> request) {
        try {
            String phone = request.get("phone");
            if (phone == null || phone.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手机号不能为空"));
            }
            authService.sendSmsCode(phone);
            return ResponseEntity.ok(ApiResponse.success("验证码已发送", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "发送验证码失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "绑定手机号", description = "绑定手机号")
    @PostMapping("/bind-phone")
    public ResponseEntity<ApiResponse<Void>> bindPhone(@RequestBody Map<String, String> request) {
        try {
            String phone = request.get("phone");
            String code = request.get("code");
            if (phone == null || phone.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "手机号不能为空"));
            }
            if (code == null || code.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "验证码不能为空"));
            }
            authService.bindPhone(phone, code);
            return ResponseEntity.ok(ApiResponse.success("绑定成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "绑定手机号失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "刷新Token", description = "刷新访问令牌")
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<Map<String, Object>>> refreshToken(@RequestBody Map<String, String> request) {
        try {
            String refreshToken = request.get("refreshToken");
            if (refreshToken == null || refreshToken.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "刷新令牌不能为空"));
            }
            Map<String, Object> result = authService.refreshToken(refreshToken);
            return ResponseEntity.ok(ApiResponse.success("刷新成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error(401, "刷新令牌失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "退出登录", description = "用户退出登录")
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout() {
        try {
            authService.logout();
            return ResponseEntity.ok(ApiResponse.success("退出成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "退出失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取用户信息", description = "获取当前登录用户信息")
    @GetMapping("/user-info")
    public ResponseEntity<ApiResponse<UserDTO>> getUserInfo() {
        try {
            UserDTO user = userService.getCurrentUser();
            return ResponseEntity.ok(ApiResponse.success("获取成功", user));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取用户信息失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "更新用户信息", description = "更新当前登录用户信息")
    @PutMapping("/user-info")
    public ResponseEntity<ApiResponse<UserDTO>> updateUserInfo(@RequestBody UserDTO userDTO) {
        try {
            UserDTO user = userService.updateCurrentUser(userDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", user));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新用户信息失败: " + e.getMessage()));
        }
    }
}
