package com.petshop.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.KnowledgeArticleDTO;
import com.petshop.dto.KnowledgeArticleRequest;
import com.petshop.service.KnowledgeArticleService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("KnowledgeArticleController 单元测试")
class KnowledgeArticleControllerTest {

    @Mock
    private KnowledgeArticleService knowledgeArticleService;

    private KnowledgeArticleController controller;

    @BeforeEach
    void setUp() {
        controller = new KnowledgeArticleController(knowledgeArticleService);
    }

    private KnowledgeArticleRequest request() {
        return KnowledgeArticleRequest.builder().title("t").content("c").build();
    }

    private KnowledgeArticleDTO article() {
        KnowledgeArticleDTO dto = new KnowledgeArticleDTO();
        dto.setId(1L);
        dto.setTitle("t");
        return dto;
    }

    private UserDetails principal(String username) {
        return User.withUsername(username).password("p").roles("MERCHANT").build();
    }

    @Nested
    @DisplayName("发布文章接口")
    class PublishTests {

        @Test
        @DisplayName("商家用户发布文章成功并透传作者信息")
        void merchantPublishSucceeds() {
            // Arrange
            when(knowledgeArticleService.publishArticle(any(), eq(123L), eq("123"))).thenReturn(article());

            // Act
            ResponseEntity<ApiResponse<KnowledgeArticleDTO>> response =
                    controller.publishArticle(request(), principal("123"));

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(200);
            assertThat(response.getBody()).isNotNull();
            assertThat(response.getBody().getCode()).isEqualTo(200);
            assertThat(response.getBody().getMessage()).isEqualTo("文章发布成功");
            assertThat(response.getBody().getData().getTitle()).isEqualTo("t");
        }

        @Test
        @DisplayName("管理员用户名不是数字时返回 400 失败信封")
        void adminPublishFailsWhenUsernameNotNumeric() {
            // Act
            ResponseEntity<ApiResponse<KnowledgeArticleDTO>> response =
                    controller.publishArticle(request(), principal("admin"));

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(400);
            assertThat(response.getBody().getCode()).isEqualTo(400);
            assertThat(response.getBody().getMessage())
                    .startsWith("发布文章失败：")
                    .contains("For input string");
        }
    }

    @Nested
    @DisplayName("查询与点赞接口")
    class QueryTests {

        @Test
        @DisplayName("搜索接口把 Page 转换为统一分页结构")
        void searchConvertsPageToMap() {
            // Arrange
            Page<KnowledgeArticleDTO> page = new Page<>();
            when(knowledgeArticleService.searchArticles(any())).thenReturn(page);

            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> response = controller.searchArticles(
                    null, null, null, null, null, null, null, 1, 10, "createdAt", "desc");

            // Assert
            assertThat(response.getBody().getCode()).isEqualTo(200);
            Map<String, Object> data = response.getBody().getData();
            assertThat(data.get("records")).isEqualTo(page.getRecords());
            assertThat(data.get("total")).isEqualTo(0L);
            assertThat(data.get("pageNum")).isEqualTo(1L);
            assertThat(data.get("pageSize")).isEqualTo(10L);
            assertThat(data.get("pages")).isEqualTo(0L);
        }

        @Test
        @DisplayName("文章详情返回成功信封并累加浏览量")
        void detailReturnsArticleAndIncrementsView() {
            // Arrange
            when(knowledgeArticleService.getArticleById(1L)).thenReturn(article());

            // Act
            ResponseEntity<ApiResponse<KnowledgeArticleDTO>> response = controller.getArticleById(1L);

            // Assert
            assertThat(response.getBody().getMessage()).isEqualTo("获取文章详情成功");
            assertThat(response.getBody().getData().getId()).isEqualTo(1L);
            verify(knowledgeArticleService).incrementViewCount(1L);
        }

        @Test
        @DisplayName("点赞返回成功消息并累加点赞数")
        void likeReturnsSuccessAndIncrementsLike() {
            // Act
            ResponseEntity<ApiResponse<Void>> response = controller.likeArticle(1L);

            // Assert
            assertThat(response.getBody().getMessage()).isEqualTo("点赞成功");
            assertThat(response.getBody().getData()).isNull();
            verify(knowledgeArticleService).incrementLikeCount(1L);
        }
    }
}
