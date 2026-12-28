package com.petshop.workflow;

import com.petshop.controller.api.WorkflowController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.workflow.ProcessDefinitionDTO;
import com.petshop.service.workflow.WorkflowService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("workflow 模块控制器单元测试")
class WorkflowControllersTest {

    @Mock private WorkflowService workflowService;

    private WorkflowController controller;

    @BeforeEach
    void setUp() {
        controller = new WorkflowController(workflowService);
    }

    @Nested
    @DisplayName("WorkflowController")
    class Tests {
        @Test
        @DisplayName("流程定义列表委托服务并返回空列表")
        void listDefinitions() {
            when(workflowService.listProcessDefinitions(null)).thenReturn(List.of());
            ApiResponse<List<ProcessDefinitionDTO>> response = controller.listProcessDefinitions(null);
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getData()).isEmpty();
        }

        @Test
        @DisplayName("挂起流程定义委托服务")
        void suspend() {
            ApiResponse<Void> response = controller.suspendProcessDefinition("1");
            assertThat(response.isSuccess()).isTrue();
        }
    }
}
