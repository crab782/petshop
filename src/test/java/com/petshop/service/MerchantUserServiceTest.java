package com.petshop.service;

import com.petshop.entity.MerchantUser;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.MerchantUserMapper;
import com.petshop.service.impl.MerchantUserServiceImpl;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("MerchantUserService 单元测试")
class MerchantUserServiceTest {

    @Mock
    private MerchantUserMapper merchantUserMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private MerchantUserServiceImpl merchantUserService;

    private MerchantUser testUser;
    private String rawPassword = "password123";
    private String encodedPassword = "encodedPassword123";

    @BeforeEach
    void setUp() {
        testUser = new MerchantUser();
        testUser.setId(1);
        testUser.setMerchantId(1);
        testUser.setUsername("testuser");
        testUser.setPhone("13800138000");
        testUser.setEmail("test@example.com");
        testUser.setPassword(encodedPassword);
        testUser.setRole("staff");
        testUser.setStatus("active");
        testUser.setRealName("测试用户");
        testUser.setCreatedAt(LocalDateTime.now());
        testUser.setUpdatedAt(LocalDateTime.now());
    }

    @Nested
    @DisplayName("员工注册功能测试")
    class RegisterEmployeeTests {

        @Test
        @DisplayName("测试注册员工成功")
        void testRegisterEmployee_Success() {
            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("13900139000");
            newUser.setEmail("newuser@example.com");
            newUser.setRole("staff");

            when(passwordEncoder.encode(rawPassword)).thenReturn(encodedPassword);
            when(merchantUserMapper.selectByPhone(newUser.getPhone())).thenReturn(null);
            when(merchantUserMapper.selectByEmail(newUser.getEmail())).thenReturn(null);
            when(merchantUserMapper.insert(any(MerchantUser.class))).thenReturn(1);

            MerchantUser result = merchantUserService.registerEmployee(newUser, rawPassword);

            assertNotNull(result);
            assertEquals("newuser", result.getUsername());
            assertEquals("staff", result.getRole());
            assertEquals("active", result.getStatus());
            verify(passwordEncoder).encode(rawPassword);
            verify(merchantUserMapper).insert(any(MerchantUser.class));
        }

        @Test
        @DisplayName("测试注册员工 - 手机号为空")
        void testRegisterEmployee_EmptyPhone() {
            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("");
            newUser.setEmail("newuser@example.com");

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.registerEmployee(newUser, rawPassword)
            );

            assertEquals("手机号不能为空", exception.getMessage());
            verify(merchantUserMapper, never()).insert(any());
        }

        @Test
        @DisplayName("测试注册员工 - 手机号格式错误")
        void testRegisterEmployee_InvalidPhoneFormat() {
            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("12345");
            newUser.setEmail("newuser@example.com");

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.registerEmployee(newUser, rawPassword)
            );

            assertEquals("手机号格式不正确", exception.getMessage());
            verify(merchantUserMapper, never()).insert(any());
        }

        @Test
        @DisplayName("测试注册员工 - 邮箱为空")
        void testRegisterEmployee_EmptyEmail() {
            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("13900139000");
            newUser.setEmail("");

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.registerEmployee(newUser, rawPassword)
            );

            assertEquals("邮箱不能为空", exception.getMessage());
            verify(merchantUserMapper, never()).insert(any());
        }

        @Test
        @DisplayName("测试注册员工 - 邮箱格式错误")
        void testRegisterEmployee_InvalidEmailFormat() {
            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("13900139000");
            newUser.setEmail("invalid-email");

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.registerEmployee(newUser, rawPassword)
            );

            assertEquals("邮箱格式不正确", exception.getMessage());
            verify(merchantUserMapper, never()).insert(any());
        }

        @Test
        @DisplayName("测试注册员工 - 密码长度不足")
        void testRegisterEmployee_PasswordTooShort() {
            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("13900139000");
            newUser.setEmail("newuser@example.com");

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.registerEmployee(newUser, "12345")
            );

            assertEquals("密码长度至少 6 位", exception.getMessage());
            verify(merchantUserMapper, never()).insert(any());
        }

        @Test
        @DisplayName("测试注册员工 - 手机号已存在")
        void testRegisterEmployee_PhoneExists() {
            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("13800138000");
            newUser.setEmail("newuser@example.com");

            when(merchantUserMapper.selectByPhone(newUser.getPhone())).thenReturn(testUser);

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.registerEmployee(newUser, rawPassword)
            );

            assertEquals("手机号已被使用", exception.getMessage());
            verify(merchantUserMapper, never()).insert(any());
        }

        @Test
        @DisplayName("测试注册员工 - 邮箱已存在")
        void testRegisterEmployee_EmailExists() {
            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("13900139000");
            newUser.setEmail("test@example.com");

            when(merchantUserMapper.selectByPhone(newUser.getPhone())).thenReturn(null);
            when(merchantUserMapper.selectByEmail(newUser.getEmail())).thenReturn(testUser);

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.registerEmployee(newUser, rawPassword)
            );

            assertEquals("邮箱已被使用", exception.getMessage());
            verify(merchantUserMapper, never()).insert(any());
        }

        @Test
        @DisplayName("测试注册员工 - 商家 ID 为空")
        void testRegisterEmployee_EmptyMerchantId() {
            MerchantUser newUser = new MerchantUser();
            newUser.setUsername("newuser");
            newUser.setPhone("13900139000");
            newUser.setEmail("newuser@example.com");

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.registerEmployee(newUser, rawPassword)
            );

            assertEquals("商家 ID 不能为空", exception.getMessage());
            verify(merchantUserMapper, never()).insert(any());
        }

        @Test
        @DisplayName("测试注册员工 - 默认角色为 staff")
        void testRegisterEmployee_DefaultRoleIsStaff() {
            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("13900139000");
            newUser.setEmail("newuser@example.com");

            when(passwordEncoder.encode(rawPassword)).thenReturn(encodedPassword);
            when(merchantUserMapper.selectByPhone(newUser.getPhone())).thenReturn(null);
            when(merchantUserMapper.selectByEmail(newUser.getEmail())).thenReturn(null);
            when(merchantUserMapper.insert(any(MerchantUser.class))).thenReturn(1);

            MerchantUser result = merchantUserService.registerEmployee(newUser, rawPassword);

            assertEquals("staff", result.getRole());
        }

        @Test
        @DisplayName("测试注册员工 - 密码加密调用验证")
        void testRegisterEmployee_PasswordEncoding() {
            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("13900139000");
            newUser.setEmail("newuser@example.com");

            String expectedEncodedPassword = "$2a$10$encodedPasswordHash";
            when(passwordEncoder.encode(rawPassword)).thenReturn(expectedEncodedPassword);
            when(merchantUserMapper.selectByPhone(newUser.getPhone())).thenReturn(null);
            when(merchantUserMapper.selectByEmail(newUser.getEmail())).thenReturn(null);
            when(merchantUserMapper.insert(any(MerchantUser.class))).thenReturn(1);

            merchantUserService.registerEmployee(newUser, rawPassword);

            ArgumentCaptor<MerchantUser> userCaptor = ArgumentCaptor.forClass(MerchantUser.class);
            verify(merchantUserMapper).insert(userCaptor.capture());

            MerchantUser capturedUser = userCaptor.getValue();
            assertEquals(expectedEncodedPassword, capturedUser.getPassword());
            verify(passwordEncoder, times(1)).encode(rawPassword);
        }
    }

    @Nested
    @DisplayName("员工登录功能测试")
    class LoginTests {

        @Test
        @DisplayName("测试登录成功")
        void testLogin_Success() {
            when(merchantUserMapper.selectByPhoneWithMerchant(testUser.getPhone())).thenReturn(testUser);
            when(passwordEncoder.matches(rawPassword, encodedPassword)).thenReturn(true);

            MerchantUser result = merchantUserService.login(testUser.getPhone(), rawPassword);

            assertNotNull(result);
            assertEquals(testUser.getUsername(), result.getUsername());
            verify(merchantUserMapper).selectByPhoneWithMerchant(testUser.getPhone());
        }

        @Test
        @DisplayName("测试登录 - 手机号为空")
        void testLogin_EmptyPhone() {
            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.login("", rawPassword)
            );

            assertEquals("手机号和密码不能为空", exception.getMessage());
        }

        @Test
        @DisplayName("测试登录 - 密码为空")
        void testLogin_EmptyPassword() {
            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.login(testUser.getPhone(), "")
            );

            assertEquals("手机号和密码不能为空", exception.getMessage());
        }

        @Test
        @DisplayName("测试登录 - 用户不存在")
        void testLogin_UserNotFound() {
            when(merchantUserMapper.selectByPhoneWithMerchant(testUser.getPhone())).thenReturn(null);

            ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> merchantUserService.login(testUser.getPhone(), rawPassword)
            );

            assertEquals("账号不存在", exception.getMessage());
        }

        @Test
        @DisplayName("测试登录 - 账号已禁用")
        void testLogin_AccountDisabled() {
            testUser.setStatus("inactive");
            when(merchantUserMapper.selectByPhoneWithMerchant(testUser.getPhone())).thenReturn(testUser);

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.login(testUser.getPhone(), rawPassword)
            );

            assertEquals("账号已被禁用", exception.getMessage());
        }

        @Test
        @DisplayName("测试登录 - 密码错误")
        void testLogin_WrongPassword() {
            when(merchantUserMapper.selectByPhoneWithMerchant(testUser.getPhone())).thenReturn(testUser);
            when(passwordEncoder.matches(rawPassword, encodedPassword)).thenReturn(false);

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.login(testUser.getPhone(), rawPassword)
            );

            assertEquals("密码错误", exception.getMessage());
        }
    }

    @Nested
    @DisplayName("修改角色功能测试")
    class UpdateRoleTests {

        @Test
        @DisplayName("测试修改角色成功")
        void testUpdateRole_Success() {
            when(merchantUserMapper.selectById(testUser.getId())).thenReturn(testUser);
            when(merchantUserMapper.updateById(any(MerchantUser.class))).thenReturn(1);

            MerchantUser result = merchantUserService.updateRole(testUser.getId(), "manager");

            assertNotNull(result);
            assertEquals("manager", result.getRole());
            verify(merchantUserMapper).updateById(testUser);
        }

        @Test
        @DisplayName("测试修改角色 - 员工 ID 为空")
        void testUpdateRole_EmptyId() {
            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.updateRole(null, "manager")
            );

            assertEquals("员工 ID 不能为空", exception.getMessage());
            verify(merchantUserMapper, never()).updateById(any());
        }

        @Test
        @DisplayName("测试修改角色 - 角色为空")
        void testUpdateRole_EmptyRole() {
            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.updateRole(testUser.getId(), "")
            );

            assertEquals("角色不能为空", exception.getMessage());
            verify(merchantUserMapper, never()).updateById(any());
        }

        @Test
        @DisplayName("测试修改角色 - 员工不存在")
        void testUpdateRole_UserNotFound() {
            when(merchantUserMapper.selectById(999)).thenReturn(null);

            ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> merchantUserService.updateRole(999, "manager")
            );

            assertEquals("员工不存在", exception.getMessage());
            verify(merchantUserMapper, never()).updateById(any());
        }

        @Test
        @DisplayName("测试修改角色 - updatedAt 应被设置")
        void testUpdateRole_UpdatedAtSet() {
            when(merchantUserMapper.selectById(testUser.getId())).thenReturn(testUser);
            when(merchantUserMapper.updateById(any(MerchantUser.class))).thenReturn(1);

            merchantUserService.updateRole(testUser.getId(), "manager");

            assertNotNull(testUser.getUpdatedAt());
        }
    }

    @Nested
    @DisplayName("重复手机号测试")
    class DuplicatePhoneTests {

        @Test
        @DisplayName("测试注册时手机号重复")
        void testRegisterDuplicatePhone() {
            MerchantUser existingUser = new MerchantUser();
            existingUser.setId(2);
            existingUser.setPhone("13800138000");
            existingUser.setEmail("other@example.com");

            MerchantUser newUser = new MerchantUser();
            newUser.setMerchantId(1);
            newUser.setUsername("newuser");
            newUser.setPhone("13800138000");
            newUser.setEmail("newuser@example.com");

            when(merchantUserMapper.selectByPhone(newUser.getPhone())).thenReturn(existingUser);

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.registerEmployee(newUser, rawPassword)
            );

            assertEquals("手机号已被使用", exception.getMessage());
        }

        @Test
        @DisplayName("测试更新时手机号重复")
        void testUpdateDuplicatePhone() {
            MerchantUser otherUser = new MerchantUser();
            otherUser.setId(2);
            otherUser.setPhone("13900139000");
            otherUser.setEmail("other@example.com");

            testUser.setPhone("13900139000");

            when(merchantUserMapper.selectById(testUser.getId())).thenReturn(testUser);
            when(merchantUserMapper.selectByPhone(testUser.getPhone())).thenReturn(otherUser);

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.updateEmployee(testUser)
            );

            assertEquals("手机号已被使用", exception.getMessage());
        }

        @Test
        @DisplayName("测试更新时手机号不重复 - 是自己的手机号")
        void testUpdatePhoneNotDuplicate_SamePhone() {
            when(merchantUserMapper.selectById(testUser.getId())).thenReturn(testUser);
            when(merchantUserMapper.selectByPhone(testUser.getPhone())).thenReturn(testUser);
            when(merchantUserMapper.updateById(any(MerchantUser.class))).thenReturn(1);

            assertDoesNotThrow(() -> merchantUserService.updateEmployee(testUser));
        }
    }

    @Nested
    @DisplayName("员工查询功能测试")
    class QueryTests {

        @Test
        @DisplayName("根据 ID 查询员工 - 存在")
        void testFindById_Exists() {
            when(merchantUserMapper.selectByIdWithMerchant(testUser.getId())).thenReturn(testUser);

            MerchantUser result = merchantUserService.findById(testUser.getId());

            assertNotNull(result);
            assertEquals(testUser.getUsername(), result.getUsername());
            verify(merchantUserMapper).selectByIdWithMerchant(testUser.getId());
        }

        @Test
        @DisplayName("根据 ID 查询员工 - 不存在")
        void testFindById_NotExists() {
            when(merchantUserMapper.selectByIdWithMerchant(999)).thenReturn(null);

            ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> merchantUserService.findById(999)
            );

            assertEquals("员工不存在", exception.getMessage());
        }

        @Test
        @DisplayName("根据手机号查询员工 - 存在")
        void testFindByPhone_Exists() {
            when(merchantUserMapper.selectByPhoneWithMerchant(testUser.getPhone())).thenReturn(testUser);

            MerchantUser result = merchantUserService.findByPhone(testUser.getPhone());

            assertNotNull(result);
            assertEquals(testUser.getPhone(), result.getPhone());
        }

        @Test
        @DisplayName("根据手机号查询员工 - 手机号为空")
        void testFindByPhone_EmptyPhone() {
            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.findByPhone("")
            );

            assertEquals("手机号不能为空", exception.getMessage());
        }

        @Test
        @DisplayName("根据邮箱查询员工 - 存在")
        void testFindByEmail_Exists() {
            when(merchantUserMapper.selectByEmail(testUser.getEmail())).thenReturn(testUser);

            MerchantUser result = merchantUserService.findByEmail(testUser.getEmail());

            assertNotNull(result);
            assertEquals(testUser.getEmail(), result.getEmail());
        }

        @Test
        @DisplayName("根据邮箱查询员工 - 邮箱为空")
        void testFindByEmail_EmptyEmail() {
            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.findByEmail("")
            );

            assertEquals("邮箱不能为空", exception.getMessage());
        }

        @Test
        @DisplayName("查询商家所有员工")
        void testFindByMerchantId() {
            MerchantUser user2 = new MerchantUser();
            user2.setId(2);
            user2.setUsername("user2");

            when(merchantUserMapper.selectByMerchantId(testUser.getMerchantId()))
                .thenReturn(Arrays.asList(testUser, user2));

            List<MerchantUser> result = merchantUserService.findByMerchantId(testUser.getMerchantId());

            assertEquals(2, result.size());
            verify(merchantUserMapper).selectByMerchantId(testUser.getMerchantId());
        }

        @Test
        @DisplayName("查询商家所有员工 - 商家 ID 为空")
        void testFindByMerchantId_EmptyMerchantId() {
            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.findByMerchantId(null)
            );

            assertEquals("商家 ID 不能为空", exception.getMessage());
        }
    }

    @Nested
    @DisplayName("员工状态管理测试")
    class StatusManagementTests {

        @Test
        @DisplayName("测试修改员工状态为 inactive")
        void testUpdateStatus_ToInactive() {
            when(merchantUserMapper.selectById(testUser.getId())).thenReturn(testUser);
            when(merchantUserMapper.updateById(any(MerchantUser.class))).thenReturn(1);

            MerchantUser result = merchantUserService.updateStatus(testUser.getId(), "inactive");

            assertEquals("inactive", result.getStatus());
            verify(merchantUserMapper).updateById(testUser);
        }

        @Test
        @DisplayName("测试修改员工状态为 active")
        void testUpdateStatus_ToActive() {
            testUser.setStatus("inactive");
            when(merchantUserMapper.selectById(testUser.getId())).thenReturn(testUser);
            when(merchantUserMapper.updateById(any(MerchantUser.class))).thenReturn(1);

            MerchantUser result = merchantUserService.updateStatus(testUser.getId(), "active");

            assertEquals("active", result.getStatus());
        }

        @Test
        @DisplayName("测试修改员工状态 - 无效状态")
        void testUpdateStatus_InvalidStatus() {
            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.updateStatus(testUser.getId(), "invalid")
            );

            assertEquals("状态必须是 active 或 inactive", exception.getMessage());
            verify(merchantUserMapper, never()).updateById(any());
        }

        @Test
        @DisplayName("测试修改员工状态 - 员工不存在")
        void testUpdateStatus_UserNotFound() {
            when(merchantUserMapper.selectById(999)).thenReturn(null);

            ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> merchantUserService.updateStatus(999, "inactive")
            );

            assertEquals("员工不存在", exception.getMessage());
        }
    }

    @Nested
    @DisplayName("员工删除功能测试")
    class DeleteEmployeeTests {

        @Test
        @DisplayName("测试删除员工成功")
        void testDeleteEmployee_Success() {
            when(merchantUserMapper.selectById(testUser.getId())).thenReturn(testUser);
            when(merchantUserMapper.deleteById(testUser.getId())).thenReturn(1);

            assertDoesNotThrow(() -> merchantUserService.deleteEmployee(testUser.getId()));

            verify(merchantUserMapper).deleteById(testUser.getId());
        }

        @Test
        @DisplayName("测试删除员工 - 员工 ID 为空")
        void testDeleteEmployee_EmptyId() {
            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.deleteEmployee(null)
            );

            assertEquals("员工 ID 不能为空", exception.getMessage());
            verify(merchantUserMapper, never()).deleteById(any());
        }

        @Test
        @DisplayName("测试删除员工 - 员工不存在")
        void testDeleteEmployee_UserNotFound() {
            when(merchantUserMapper.selectById(999)).thenReturn(null);

            ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> merchantUserService.deleteEmployee(999)
            );

            assertEquals("员工不存在", exception.getMessage());
            verify(merchantUserMapper, never()).deleteById(any());
        }
    }

    @Nested
    @DisplayName("员工信息更新功能测试")
    class UpdateEmployeeTests {

        @Test
        @DisplayName("测试更新员工信息成功")
        void testUpdateEmployee_Success() {
            testUser.setUsername("updatedUsername");
            testUser.setRealName("更新后的名字");

            when(merchantUserMapper.selectById(testUser.getId())).thenReturn(testUser);
            when(merchantUserMapper.selectByPhone(testUser.getPhone())).thenReturn(null);
            when(merchantUserMapper.selectByEmail(testUser.getEmail())).thenReturn(null);
            when(merchantUserMapper.updateById(any(MerchantUser.class))).thenReturn(1);

            MerchantUser result = merchantUserService.updateEmployee(testUser);

            assertNotNull(result);
            assertEquals("updatedUsername", result.getUsername());
            assertEquals("更新后的名字", result.getRealName());
            verify(merchantUserMapper).updateById(any(MerchantUser.class));
        }

        @Test
        @DisplayName("测试更新员工信息 - 员工 ID 为空")
        void testUpdateEmployee_EmptyId() {
            testUser.setId(null);

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.updateEmployee(testUser)
            );

            assertEquals("员工 ID 不能为空", exception.getMessage());
        }

        @Test
        @DisplayName("测试更新员工信息 - 员工不存在")
        void testUpdateEmployee_UserNotFound() {
            when(merchantUserMapper.selectById(999)).thenReturn(null);

            ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> merchantUserService.updateEmployee(testUser)
            );

            assertEquals("员工不存在", exception.getMessage());
        }

        @Test
        @DisplayName("测试更新员工信息 - 手机号冲突")
        void testUpdateEmployee_PhoneConflict() {
            MerchantUser otherUser = new MerchantUser();
            otherUser.setId(2);
            otherUser.setPhone("13900139000");

            testUser.setPhone("13900139000");

            when(merchantUserMapper.selectById(testUser.getId())).thenReturn(testUser);
            when(merchantUserMapper.selectByPhone(testUser.getPhone())).thenReturn(otherUser);

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.updateEmployee(testUser)
            );

            assertEquals("手机号已被使用", exception.getMessage());
        }

        @Test
        @DisplayName("测试更新员工信息 - 邮箱冲突")
        void testUpdateEmployee_EmailConflict() {
            MerchantUser otherUser = new MerchantUser();
            otherUser.setId(2);
            otherUser.setEmail("used@example.com");

            testUser.setEmail("used@example.com");

            when(merchantUserMapper.selectById(testUser.getId())).thenReturn(testUser);
            when(merchantUserMapper.selectByPhone(testUser.getPhone())).thenReturn(null);
            when(merchantUserMapper.selectByEmail(testUser.getEmail())).thenReturn(otherUser);

            BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> merchantUserService.updateEmployee(testUser)
            );

            assertEquals("邮箱已被使用", exception.getMessage());
        }
    }
}
