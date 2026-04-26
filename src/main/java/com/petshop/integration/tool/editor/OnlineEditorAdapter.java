package com.petshop.integration.tool.editor;

import com.petshop.integration.tool.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
public class OnlineEditorAdapter implements ToolAdapter {
    
    private ToolConfig.EditorConfig config;
    
    private final Map<String, EditSession> sessions = new ConcurrentHashMap<>();
    
    private final Map<String, List<EditHistory>> historyMap = new ConcurrentHashMap<>();
    
    @Override
    public String getToolType() {
        return "editor";
    }
    
    @Override
    public String getProvider() {
        return "online";
    }
    
    @Override
    public boolean isAvailable() {
        return config != null && config.getEnabled();
    }
    
    @Override
    public ToolResult execute(ToolRequest request) {
        String operation = request.getOperation();
        
        switch (operation.toLowerCase()) {
            case "create_document":
                return createDocument(request);
            case "edit_document":
                return editDocument(request);
            case "create_image":
                return createImage(request);
            case "edit_image":
                return editImage(request);
            case "get_history":
                return getHistory(request);
            case "restore_version":
                return restoreVersion(request);
            case "save":
                return saveDocument(request);
            case "export":
                return exportDocument(request);
            case "close_session":
                return closeSession(request);
            default:
                return ToolResult.failure(request.getRequestId(),
                    "INVALID_OPERATION",
                    "Unknown operation: " + operation);
        }
    }
    
    @Override
    public ToolResult validate(ToolRequest request) {
        String operation = request.getOperation();
        
        if (operation == null || operation.trim().isEmpty()) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_OPERATION",
                "Operation is required");
        }
        
        switch (operation.toLowerCase()) {
            case "create_document":
            case "create_image":
                return validateCreateRequest(request);
            case "edit_document":
            case "edit_image":
                return validateEditRequest(request);
            case "get_history":
            case "restore_version":
                return validateHistoryRequest(request);
            case "save":
            case "export":
                return validateSaveRequest(request);
            case "close_session":
                return validateCloseRequest(request);
            default:
                return ToolResult.success("Validation passed");
        }
    }
    
    @Override
    public void initialize(ToolConfig config) {
        this.config = config.getEditor();
        log.info("OnlineEditorAdapter initialized with provider: {}", 
            this.config.getProvider());
    }
    
    @Override
    public void shutdown() {
        sessions.clear();
        historyMap.clear();
        log.info("OnlineEditorAdapter shutdown completed");
    }
    
    private ToolResult createDocument(ToolRequest request) {
        try {
            String sessionId = UUID.randomUUID().toString();
            String documentType = (String) request.getParam("documentType");
            String title = (String) request.getParam("title");
            String content = (String) request.getParam("content");
            
            EditSession session = new EditSession();
            session.setSessionId(sessionId);
            session.setDocumentType(documentType);
            session.setTitle(title);
            session.setContent(content != null ? content : "");
            session.setCreatedBy(request.getUserId());
            session.setCreatedAt(LocalDateTime.now());
            session.setLastModified(LocalDateTime.now());
            
            sessions.put(sessionId, session);
            
            EditHistory history = new EditHistory();
            history.setVersion(1);
            history.setContent(session.getContent());
            history.setModifiedBy(request.getUserId());
            history.setModifiedAt(LocalDateTime.now());
            history.setOperation("create");
            
            historyMap.computeIfAbsent(sessionId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("documentType", documentType);
            result.put("title", title);
            result.put("version", 1);
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error creating document: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "CREATE_ERROR",
                "Failed to create document: " + e.getMessage());
        }
    }
    
    private ToolResult editDocument(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            String content = (String) request.getParam("content");
            
            EditSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Edit session not found: " + sessionId);
            }
            
            String oldContent = session.getContent();
            session.setContent(content);
            session.setLastModified(LocalDateTime.now());
            
            List<EditHistory> historyList = historyMap.computeIfAbsent(sessionId, k -> new ArrayList<>());
            EditHistory history = new EditHistory();
            history.setVersion(historyList.size() + 1);
            history.setContent(content);
            history.setPreviousContent(oldContent);
            history.setModifiedBy(request.getUserId());
            history.setModifiedAt(LocalDateTime.now());
            history.setOperation("edit");
            historyList.add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("version", history.getVersion());
            result.put("lastModified", session.getLastModified());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error editing document: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "EDIT_ERROR",
                "Failed to edit document: " + e.getMessage());
        }
    }
    
    private ToolResult createImage(ToolRequest request) {
        try {
            String sessionId = UUID.randomUUID().toString();
            String imageUrl = (String) request.getParam("imageUrl");
            Integer width = (Integer) request.getParam("width");
            Integer height = (Integer) request.getParam("height");
            
            EditSession session = new EditSession();
            session.setSessionId(sessionId);
            session.setDocumentType("image");
            session.setImageUrl(imageUrl);
            session.setWidth(width != null ? width : 800);
            session.setHeight(height != null ? height : 600);
            session.setCreatedBy(request.getUserId());
            session.setCreatedAt(LocalDateTime.now());
            session.setLastModified(LocalDateTime.now());
            
            sessions.put(sessionId, session);
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("imageUrl", imageUrl);
            result.put("width", session.getWidth());
            result.put("height", session.getHeight());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error creating image: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "CREATE_IMAGE_ERROR",
                "Failed to create image: " + e.getMessage());
        }
    }
    
    private ToolResult editImage(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            Map<String, Object> edits = (Map<String, Object>) request.getParam("edits");
            
            EditSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Edit session not found: " + sessionId);
            }
            
            if (edits != null) {
                if (edits.containsKey("width")) {
                    session.setWidth((Integer) edits.get("width"));
                }
                if (edits.containsKey("height")) {
                    session.setHeight((Integer) edits.get("height"));
                }
                if (edits.containsKey("filters")) {
                    session.setFilters((Map<String, Object>) edits.get("filters"));
                }
            }
            
            session.setLastModified(LocalDateTime.now());
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("lastModified", session.getLastModified());
            result.put("edits", edits);
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error editing image: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "EDIT_IMAGE_ERROR",
                "Failed to edit image: " + e.getMessage());
        }
    }
    
    private ToolResult getHistory(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            
            List<EditHistory> historyList = historyMap.get(sessionId);
            if (historyList == null || historyList.isEmpty()) {
                return ToolResult.failure(request.getRequestId(),
                    "NO_HISTORY",
                    "No history found for session: " + sessionId);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("history", historyList);
            result.put("totalVersions", historyList.size());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error getting history: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "HISTORY_ERROR",
                "Failed to get history: " + e.getMessage());
        }
    }
    
    private ToolResult restoreVersion(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            Integer version = (Integer) request.getParam("version");
            
            List<EditHistory> historyList = historyMap.get(sessionId);
            if (historyList == null || historyList.isEmpty()) {
                return ToolResult.failure(request.getRequestId(),
                    "NO_HISTORY",
                    "No history found for session: " + sessionId);
            }
            
            EditHistory targetHistory = historyList.stream()
                .filter(h -> h.getVersion().equals(version))
                .findFirst()
                .orElse(null);
            
            if (targetHistory == null) {
                return ToolResult.failure(request.getRequestId(),
                    "VERSION_NOT_FOUND",
                    "Version not found: " + version);
            }
            
            EditSession session = sessions.get(sessionId);
            if (session != null) {
                session.setContent(targetHistory.getContent());
                session.setLastModified(LocalDateTime.now());
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("restoredVersion", version);
            result.put("content", targetHistory.getContent());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error restoring version: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "RESTORE_ERROR",
                "Failed to restore version: " + e.getMessage());
        }
    }
    
    private ToolResult saveDocument(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            
            EditSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Edit session not found: " + sessionId);
            }
            
            String savedPath = "/saved/" + sessionId + "_" + System.currentTimeMillis();
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("savedPath", savedPath);
            result.put("savedAt", LocalDateTime.now());
            result.put("size", session.getContent() != null ? session.getContent().length() : 0);
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error saving document: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "SAVE_ERROR",
                "Failed to save document: " + e.getMessage());
        }
    }
    
    private ToolResult exportDocument(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            String format = (String) request.getParam("format");
            
            EditSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Edit session not found: " + sessionId);
            }
            
            String exportPath = "/export/" + sessionId + "." + format;
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("exportPath", exportPath);
            result.put("format", format);
            result.put("exportedAt", LocalDateTime.now());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error exporting document: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "EXPORT_ERROR",
                "Failed to export document: " + e.getMessage());
        }
    }
    
    private ToolResult closeSession(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            
            EditSession session = sessions.remove(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Edit session not found: " + sessionId);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("closedAt", LocalDateTime.now());
            result.put("message", "Session closed successfully");
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error closing session: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "CLOSE_ERROR",
                "Failed to close session: " + e.getMessage());
        }
    }
    
    private ToolResult validateCreateRequest(ToolRequest request) {
        if (request.getParam("documentType") == null && request.getParam("imageUrl") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_DOCUMENT_TYPE",
                "Document type or image URL is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateEditRequest(ToolRequest request) {
        if (request.getParam("sessionId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_SESSION_ID",
                "Session ID is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateHistoryRequest(ToolRequest request) {
        if (request.getParam("sessionId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_SESSION_ID",
                "Session ID is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateSaveRequest(ToolRequest request) {
        if (request.getParam("sessionId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_SESSION_ID",
                "Session ID is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateCloseRequest(ToolRequest request) {
        if (request.getParam("sessionId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_SESSION_ID",
                "Session ID is required");
        }
        return ToolResult.success("Validation passed");
    }
}
