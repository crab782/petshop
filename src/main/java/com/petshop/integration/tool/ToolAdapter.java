package com.petshop.integration.tool;

public interface ToolAdapter {
    
    String getToolType();
    
    String getProvider();
    
    boolean isAvailable();
    
    ToolResult execute(ToolRequest request);
    
    ToolResult validate(ToolRequest request);
    
    void initialize(ToolConfig config);
    
    void shutdown();
}
