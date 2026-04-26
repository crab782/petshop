package com.petshop.integration.tool.collaboration;

import com.petshop.integration.tool.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
public class DocCollaborationAdapter implements ToolAdapter {
    
    private ToolConfig.CollaborationConfig config;
    
    private final Map<String, CollaborationSession> sessions = new ConcurrentHashMap<>();
    
    private final Map<String, List<CollaborationHistory>> historyMap = new ConcurrentHashMap<>();
    
    @Override
    public String getToolType() {
        return "collaboration";
    }
    
    @Override
    public String getProvider() {
        return "doc";
    }
    
    @Override
    public boolean isAvailable() {
        return config != null && config.getEnabled();
    }
    
    @Override
    public ToolResult execute(ToolRequest request) {
        String operation = request.getOperation();
        
        switch (operation.toLowerCase()) {
            case "create_session":
                return createSession(request);
            case "join_session":
                return joinSession(request);
            case "leave_session":
                return leaveSession(request);
            case "update_content":
                return updateContent(request);
            case "get_content":
                return getContent(request);
            case "set_permission":
                return setPermission(request);
            case "get_permissions":
                return getPermissions(request);
            case "sync_state":
                return syncState(request);
            case "get_participants":
                return getParticipants(request);
            case "get_history":
                return getHistory(request);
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
            case "create_session":
                return validateCreateSessionRequest(request);
            case "join_session":
            case "leave_session":
                return validateJoinLeaveRequest(request);
            case "update_content":
            case "get_content":
                return validateContentRequest(request);
            case "set_permission":
            case "get_permissions":
                return validatePermissionRequest(request);
            case "sync_state":
            case "get_participants":
            case "get_history":
            case "close_session":
                return validateSessionRequest(request);
            default:
                return ToolResult.success("Validation passed");
        }
    }
    
    @Override
    public void initialize(ToolConfig config) {
        this.config = config.getCollaboration();
        log.info("DocCollaborationAdapter initialized with provider: {}", 
            this.config.getProvider());
    }
    
    @Override
    public void shutdown() {
        sessions.clear();
        historyMap.clear();
        log.info("DocCollaborationAdapter shutdown completed");
    }
    
    private ToolResult createSession(ToolRequest request) {
        try {
            String sessionId = UUID.randomUUID().toString();
            String documentTitle = (String) request.getParam("documentTitle");
            String initialContent = (String) request.getParam("initialContent");
            
            CollaborationSession session = new CollaborationSession();
            session.setSessionId(sessionId);
            session.setDocumentTitle(documentTitle);
            session.setContent(initialContent != null ? initialContent : "");
            session.setCreatedBy(request.getUserId());
            session.setCreatedAt(LocalDateTime.now());
            session.setLastModified(LocalDateTime.now());
            session.setStatus("active");
            
            CollaborationParticipant creator = new CollaborationParticipant();
            creator.setUserId(request.getUserId());
            creator.setUserName(request.getUserName());
            creator.setRole("owner");
            creator.setJoinedAt(LocalDateTime.now());
            creator.setLastActive(LocalDateTime.now());
            creator.setOnline(true);
            
            session.getParticipants().put(request.getUserId(), creator);
            
            sessions.put(sessionId, session);
            
            CollaborationHistory history = new CollaborationHistory();
            history.setSessionId(sessionId);
            history.setOperation("create");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Session created");
            
            historyMap.computeIfAbsent(sessionId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("documentTitle", documentTitle);
            result.put("role", "owner");
            result.put("createdAt", session.getCreatedAt());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error creating collaboration session: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "CREATE_SESSION_ERROR",
                "Failed to create session: " + e.getMessage());
        }
    }
    
    private ToolResult joinSession(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            
            CollaborationSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Collaboration session not found: " + sessionId);
            }
            
            if (session.getParticipants().size() >= config.getMaxParticipants()) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_FULL",
                    "Session has reached maximum participants");
            }
            
            CollaborationParticipant participant = new CollaborationParticipant();
            participant.setUserId(request.getUserId());
            participant.setUserName(request.getUserName());
            participant.setRole("editor");
            participant.setJoinedAt(LocalDateTime.now());
            participant.setLastActive(LocalDateTime.now());
            participant.setOnline(true);
            
            session.getParticipants().put(request.getUserId(), participant);
            
            CollaborationHistory history = new CollaborationHistory();
            history.setSessionId(sessionId);
            history.setOperation("join");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("User joined session");
            
            historyMap.computeIfAbsent(sessionId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("role", "editor");
            result.put("content", session.getContent());
            result.put("participants", session.getParticipants().values());
            result.put("joinedAt", participant.getJoinedAt());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error joining session: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "JOIN_SESSION_ERROR",
                "Failed to join session: " + e.getMessage());
        }
    }
    
    private ToolResult leaveSession(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            
            CollaborationSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Collaboration session not found: " + sessionId);
            }
            
            CollaborationParticipant participant = session.getParticipants().remove(request.getUserId());
            if (participant == null) {
                return ToolResult.failure(request.getRequestId(),
                    "NOT_IN_SESSION",
                    "User is not in this session");
            }
            
            CollaborationHistory history = new CollaborationHistory();
            history.setSessionId(sessionId);
            history.setOperation("leave");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("User left session");
            
            historyMap.computeIfAbsent(sessionId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("leftAt", LocalDateTime.now());
            result.put("message", "Successfully left session");
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error leaving session: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "LEAVE_SESSION_ERROR",
                "Failed to leave session: " + e.getMessage());
        }
    }
    
    private ToolResult updateContent(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            String content = (String) request.getParam("content");
            String changeDelta = (String) request.getParam("changeDelta");
            
            CollaborationSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Collaboration session not found: " + sessionId);
            }
            
            CollaborationParticipant participant = session.getParticipants().get(request.getUserId());
            if (participant == null) {
                return ToolResult.failure(request.getRequestId(),
                    "NOT_IN_SESSION",
                    "User is not in this session");
            }
            
            if (!"owner".equals(participant.getRole()) && !"editor".equals(participant.getRole())) {
                return ToolResult.failure(request.getRequestId(),
                    "NO_PERMISSION",
                    "User does not have permission to edit");
            }
            
            String oldContent = session.getContent();
            session.setContent(content);
            session.setLastModified(LocalDateTime.now());
            participant.setLastActive(LocalDateTime.now());
            
            CollaborationHistory history = new CollaborationHistory();
            history.setSessionId(sessionId);
            history.setOperation("update");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setPreviousContent(oldContent);
            history.setNewContent(content);
            history.setDetails(changeDelta);
            
            historyMap.computeIfAbsent(sessionId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("lastModified", session.getLastModified());
            result.put("version", historyMap.get(sessionId).size());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error updating content: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "UPDATE_CONTENT_ERROR",
                "Failed to update content: " + e.getMessage());
        }
    }
    
    private ToolResult getContent(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            
            CollaborationSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Collaboration session not found: " + sessionId);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("content", session.getContent());
            result.put("lastModified", session.getLastModified());
            result.put("version", historyMap.getOrDefault(sessionId, new ArrayList<>()).size());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error getting content: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "GET_CONTENT_ERROR",
                "Failed to get content: " + e.getMessage());
        }
    }
    
    private ToolResult setPermission(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            Long targetUserId = ((Number) request.getParam("targetUserId")).longValue();
            String role = (String) request.getParam("role");
            
            CollaborationSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Collaboration session not found: " + sessionId);
            }
            
            CollaborationParticipant requester = session.getParticipants().get(request.getUserId());
            if (requester == null || !"owner".equals(requester.getRole())) {
                return ToolResult.failure(request.getRequestId(),
                    "NO_PERMISSION",
                    "Only owner can set permissions");
            }
            
            CollaborationParticipant target = session.getParticipants().get(targetUserId);
            if (target == null) {
                return ToolResult.failure(request.getRequestId(),
                    "USER_NOT_IN_SESSION",
                    "Target user is not in session");
            }
            
            String oldRole = target.getRole();
            target.setRole(role);
            
            CollaborationHistory history = new CollaborationHistory();
            history.setSessionId(sessionId);
            history.setOperation("permission_change");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Changed role from " + oldRole + " to " + role + " for user " + targetUserId);
            
            historyMap.computeIfAbsent(sessionId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("targetUserId", targetUserId);
            result.put("newRole", role);
            result.put("changedAt", LocalDateTime.now());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error setting permission: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "SET_PERMISSION_ERROR",
                "Failed to set permission: " + e.getMessage());
        }
    }
    
    private ToolResult getPermissions(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            
            CollaborationSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Collaboration session not found: " + sessionId);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("permissions", session.getParticipants());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error getting permissions: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "GET_PERMISSIONS_ERROR",
                "Failed to get permissions: " + e.getMessage());
        }
    }
    
    private ToolResult syncState(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            
            CollaborationSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Collaboration session not found: " + sessionId);
            }
            
            CollaborationParticipant participant = session.getParticipants().get(request.getUserId());
            if (participant != null) {
                participant.setLastActive(LocalDateTime.now());
                participant.setOnline(true);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("content", session.getContent());
            result.put("participants", session.getParticipants().values());
            result.put("lastModified", session.getLastModified());
            result.put("status", session.getStatus());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error syncing state: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "SYNC_STATE_ERROR",
                "Failed to sync state: " + e.getMessage());
        }
    }
    
    private ToolResult getParticipants(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            
            CollaborationSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Collaboration session not found: " + sessionId);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("participants", session.getParticipants().values());
            result.put("totalParticipants", session.getParticipants().size());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error getting participants: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "GET_PARTICIPANTS_ERROR",
                "Failed to get participants: " + e.getMessage());
        }
    }
    
    private ToolResult getHistory(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            Integer limit = (Integer) request.getParam("limit");
            
            List<CollaborationHistory> historyList = historyMap.get(sessionId);
            if (historyList == null || historyList.isEmpty()) {
                return ToolResult.failure(request.getRequestId(),
                    "NO_HISTORY",
                    "No history found for session: " + sessionId);
            }
            
            List<CollaborationHistory> resultHistory = historyList;
            if (limit != null && limit > 0 && limit < historyList.size()) {
                resultHistory = historyList.subList(historyList.size() - limit, historyList.size());
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("history", resultHistory);
            result.put("totalRecords", historyList.size());
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error getting history: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "GET_HISTORY_ERROR",
                "Failed to get history: " + e.getMessage());
        }
    }
    
    private ToolResult closeSession(ToolRequest request) {
        try {
            String sessionId = (String) request.getParam("sessionId");
            
            CollaborationSession session = sessions.get(sessionId);
            if (session == null) {
                return ToolResult.failure(request.getRequestId(),
                    "SESSION_NOT_FOUND",
                    "Collaboration session not found: " + sessionId);
            }
            
            CollaborationParticipant participant = session.getParticipants().get(request.getUserId());
            if (participant == null || !"owner".equals(participant.getRole())) {
                return ToolResult.failure(request.getRequestId(),
                    "NO_PERMISSION",
                    "Only owner can close session");
            }
            
            session.setStatus("closed");
            sessions.remove(sessionId);
            
            CollaborationHistory history = new CollaborationHistory();
            history.setSessionId(sessionId);
            history.setOperation("close");
            history.setUserId(request.getUserId());
            history.setTimestamp(LocalDateTime.now());
            history.setDetails("Session closed");
            
            historyMap.computeIfAbsent(sessionId, k -> new ArrayList<>()).add(history);
            
            Map<String, Object> result = new HashMap<>();
            result.put("sessionId", sessionId);
            result.put("closedAt", LocalDateTime.now());
            result.put("message", "Session closed successfully");
            
            return ToolResult.success(request.getRequestId(), result);
        } catch (Exception e) {
            log.error("Error closing session: {}", e.getMessage(), e);
            return ToolResult.failure(request.getRequestId(),
                "CLOSE_SESSION_ERROR",
                "Failed to close session: " + e.getMessage());
        }
    }
    
    private ToolResult validateCreateSessionRequest(ToolRequest request) {
        if (request.getParam("documentTitle") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_TITLE",
                "Document title is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateJoinLeaveRequest(ToolRequest request) {
        if (request.getParam("sessionId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_SESSION_ID",
                "Session ID is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateContentRequest(ToolRequest request) {
        if (request.getParam("sessionId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_SESSION_ID",
                "Session ID is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validatePermissionRequest(ToolRequest request) {
        if (request.getParam("sessionId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_SESSION_ID",
                "Session ID is required");
        }
        return ToolResult.success("Validation passed");
    }
    
    private ToolResult validateSessionRequest(ToolRequest request) {
        if (request.getParam("sessionId") == null) {
            return ToolResult.failure(request.getRequestId(),
                "MISSING_SESSION_ID",
                "Session ID is required");
        }
        return ToolResult.success("Validation passed");
    }
}
