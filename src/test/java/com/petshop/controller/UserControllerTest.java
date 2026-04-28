package com.petshop.controller;

import com.petshop.base.AbstractControllerTest;
import com.petshop.dto.UserDTO;
import com.petshop.entity.User;
import com.petshop.service.UserService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("UserController 集成测试")
class UserControllerTest extends AbstractControllerTest {

    @MockBean
    private UserService userService;

    private static final String BASE_URL = "/api/users";

    @Nested
    @DisplayName("用户查询测试")
    class QueryUserTests {

        @Test
        @DisplayName("根据ID查询用户 - 成功")
        void testGetUserById_Success() throws Exception {
            User user = new User();
            user.setId(1);
            user.setUsername("testuser");
            user.setEmail("test@example.com");

            when(userService.findById(1)).thenReturn(user);

            mockMvc.perform(get(BASE_URL + "/{id}", 1))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.id").value(1))
                    .andExpect(jsonPath("$.data.username").value("testuser"))
                    .andExpect(jsonPath("$.data.email").value("test@example.com"));

            verify(userService, times(1)).findById(1);
        }

        @Test
        @DisplayName("根据ID查询用户 - 不存在")
        void testGetUserById_NotFound() throws Exception {
            when(userService.findById(999)).thenReturn(null);

            mockMvc.perform(get(BASE_URL + "/{id}", 999))
                    .andExpect(status().isNotFound());

            verify(userService, times(1)).findById(999);
        }

        @Test
        @DisplayName("查询所有用户 - 成功")
        void testGetAllUsers_Success() throws Exception {
            User user1 = new User();
            user1.setId(1);
            user1.setUsername("user1");

            User user2 = new User();
            user2.setId(2);
            user2.setUsername("user2");

            List<User> users = Arrays.asList(user1, user2);
            when(userService.findAll()).thenReturn(users);

            mockMvc.perform(get(BASE_URL))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").isArray())
                    .andExpect(jsonPath("$.data.length()").value(2))
                    .andExpect(jsonPath("$.data[0].username").value("user1"))
                    .andExpect(jsonPath("$.data[1].username").value("user2"));

            verify(userService, times(1)).findAll();
        }

        @Test
        @DisplayName("分页查询用户 - 成功")
        void testGetUsersWithPaging_Success() throws Exception {
            User user = new User();
            user.setId(1);
            user.setUsername("testuser");

            List<User> users = Arrays.asList(user);
            when(userService.findAll(any())).thenReturn(users);

            mockMvc.perform(get(BASE_URL + "/page")
                            .param("page", "0")
                            .param("size", "10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").isArray());

            verify(userService, times(1)).findAll(any());
        }

        @Test
        @DisplayName("根据邮箱查询用户 - 成功")
        void testGetUserByEmail_Success() throws Exception {
            User user = new User();
            user.setId(1);
            user.setEmail("test@example.com");

            when(userService.findByEmail("test@example.com")).thenReturn(user);

            mockMvc.perform(get(BASE_URL + "/email/{email}", "test@example.com"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.email").value("test@example.com"));

            verify(userService, times(1)).findByEmail("test@example.com");
        }
    }

    @Nested
    @DisplayName("用户更新测试")
    class UpdateUserTests {

        @Test
        @DisplayName("更新用户信息 - 成功")
        void testUpdateUser_Success() throws Exception {
            UserDTO userDTO = new UserDTO();
            userDTO.setUsername("updateduser");
            userDTO.setEmail("updated@example.com");
            userDTO.setPhone("13900139000");

            User updatedUser = new User();
            updatedUser.setId(1);
            updatedUser.setUsername("updateduser");
            updatedUser.setEmail("updated@example.com");

            when(userService.update(any(User.class))).thenReturn(updatedUser);

            mockMvc.perform(put(BASE_URL + "/{id}", 1)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(userDTO)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.username").value("updateduser"))
                    .andExpect(jsonPath("$.data.email").value("updated@example.com"));

            verify(userService, times(1)).update(any(User.class));
        }

        @Test
        @DisplayName("更新用户状态 - 成功")
        void testUpdateUserStatus_Success() throws Exception {
            doNothing().when(userService).updateStatus(1, "inactive");

            mockMvc.perform(patch(BASE_URL + "/{id}/status", 1)
                            .param("status", "inactive"))
                    .andExpect(status().isOk());

            verify(userService, times(1)).updateStatus(1, "inactive");
        }

        @Test
        @DisplayName("更新用户头像 - 成功")
        void testUpdateUserAvatar_Success() throws Exception {
            String avatarUrl = "https://example.com/newavatar.jpg";

            doNothing().when(userService).updateAvatar(1, avatarUrl);

            mockMvc.perform(patch(BASE_URL + "/{id}/avatar", 1)
                            .param("avatarUrl", avatarUrl))
                    .andExpect(status().isOk());

            verify(userService, times(1)).updateAvatar(1, avatarUrl);
        }
    }

    @Nested
    @DisplayName("用户删除测试")
    class DeleteUserTests {

        @Test
        @DisplayName("删除用户 - 成功")
        void testDeleteUser_Success() throws Exception {
            doNothing().when(userService).delete(1);

            mockMvc.perform(delete(BASE_URL + "/{id}", 1))
                    .andExpect(status().isOk());

            verify(userService, times(1)).delete(1);
        }

        @Test
        @DisplayName("批量删除用户 - 成功")
        void testBatchDeleteUsers_Success() throws Exception {
            List<Integer> ids = Arrays.asList(1, 2, 3);

            doNothing().when(userService).deleteAll(ids);

            mockMvc.perform(delete(BASE_URL + "/batch")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(toJson(ids)))
                    .andExpect(status().isOk());

            verify(userService, times(1)).deleteAll(ids);
        }
    }

    @Nested
    @DisplayName("用户搜索测试")
    class SearchUserTests {

        @Test
        @DisplayName("搜索用户 - 成功")
        void testSearchUsers_Success() throws Exception {
            User user = new User();
            user.setId(1);
            user.setUsername("testuser");

            List<User> users = Arrays.asList(user);
            when(userService.search("test")).thenReturn(users);

            mockMvc.perform(get(BASE_URL + "/search")
                            .param("keyword", "test"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").isArray())
                    .andExpect(jsonPath("$.data[0].username").value("testuser"));

            verify(userService, times(1)).search("test");
        }

        @Test
        @DisplayName("搜索用户 - 空关键词")
        void testSearchUsers_EmptyKeyword() throws Exception {
            mockMvc.perform(get(BASE_URL + "/search")
                            .param("keyword", ""))
                    .andExpect(status().isBadRequest());

            verify(userService, never()).search(anyString());
        }
    }

    @Nested
    @DisplayName("用户权限测试")
    class UserPermissionTests {

        @Test
        @DisplayName("检查用户权限 - 有权限")
        void testCheckPermission_HasPermission() throws Exception {
            when(userService.hasPermission(1, "user:read")).thenReturn(true);

            mockMvc.perform(get(BASE_URL + "/{id}/permissions/check", 1)
                            .param("permission", "user:read"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").value(true));

            verify(userService, times(1)).hasPermission(1, "user:read");
        }

        @Test
        @DisplayName("检查用户权限 - 无权限")
        void testCheckPermission_NoPermission() throws Exception {
            when(userService.hasPermission(1, "admin:write")).thenReturn(false);

            mockMvc.perform(get(BASE_URL + "/{id}/permissions/check", 1)
                            .param("permission", "admin:write"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").value(false));

            verify(userService, times(1)).hasPermission(1, "admin:write");
        }
    }
}
