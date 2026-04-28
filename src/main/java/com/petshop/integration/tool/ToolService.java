package com.petshop.integration.tool;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import jakarta.annotation.PostConstruct;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ToolService {
    
    private final ToolConfig toolConfig;
    
    private final List<ToolAdapter> toolAdapters;
    
    private final Map<String, ToolAdapter> adapterMap = new HashMap<>();
    
    @PostConstruct
    public void init() {
        for (ToolAdapter adapter : toolAdapters) {
            adapter.initialize(toolConfig);
            String key = adapter.getToolType() + ":" + adapter.getProvider();
            adapterMap.put(key, adapter);
            log.info("Registered tool adapter: {}", key);
        }
    }
    
    public ToolResult executeTool(ToolRequest request) {
        String toolType = request.getToolType();
        
        if (!toolConfig.isToolEnabled(toolType)) {
            return ToolResult.failure(request.getRequestId(), 
                "TOOL_DISABLED", 
                "Tool type " + toolType + " is not enabled");
        }
        
        ToolAdapter adapter = findAdapter(toolType);
        if (adapter == null) {
            return ToolResult.failure(request.getRequestId(),
                "ADAPTER_NOT_FOUND",
                "No adapter found for tool type: " + toolType);
        }
        
        if (!adapter.isAvailable()) {
            return ToolResult.failure(request.getRequestId(),
                "TOOL_UNAVAILABLE",
                "Tool " + toolType + " is currently unavailable");
        }
        
        ToolResult validationResult = adapter.validate(request);
        if (!validationResult.getSuccess()) {
            return validationResult;
        }
        
        long startTime = System.currentTimeMillis();
        try {
            ToolResult result = adapter.execute(request);
            result.setExecutionTime(System.currentTimeMillis() - startTime);
            return result;
        } catch (Exception e) {
            log.error("Error executing tool {}: {}", toolType, e.getMessage(), e);
            ToolResult result = ToolResult.failure(request.getRequestId(),
                "EXECUTION_ERROR",
                "Error executing tool: " + e.getMessage());
            result.setExecutionTime(System.currentTimeMillis() - startTime);
            return result;
        }
    }
    
    public Optional<ToolAdapter> getAdapter(String toolType, String provider) {
        String key = toolType + ":" + provider;
        return Optional.ofNullable(adapterMap.get(key));
    }
    
    public List<String> getAvailableTools() {
        return adapterMap.entrySet().stream()
            .filter(entry -> entry.getValue().isAvailable())
            .map(Map.Entry::getKey)
            .collect(java.util.stream.Collectors.toList());
    }
    
    public boolean isToolAvailable(String toolType) {
        ToolAdapter adapter = findAdapter(toolType);
        return adapter != null && adapter.isAvailable();
    }
    
    private ToolAdapter findAdapter(String toolType) {
        return adapterMap.entrySet().stream()
            .filter(entry -> entry.getKey().startsWith(toolType + ":"))
            .map(Map.Entry::getValue)
            .findFirst()
            .orElse(null);
    }
    
    public void shutdown() {
        adapterMap.values().forEach(adapter -> {
            try {
                adapter.shutdown();
            } catch (Exception e) {
                log.error("Error shutting down adapter {}: {}", 
                    adapter.getToolType(), e.getMessage());
            }
        });
        adapterMap.clear();
    }
}
