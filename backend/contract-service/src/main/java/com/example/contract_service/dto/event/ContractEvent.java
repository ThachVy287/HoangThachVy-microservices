
package com.example.contract_service.dto.event;

public class ContractEvent {

    private String eventType;
    private String contractCode;
    private Long roomId;
    private Long tenantId;
    private String status;
    private String message;

    public ContractEvent() {
    }

    public ContractEvent(
            String eventType,
            String contractCode,
            Long roomId,
            Long tenantId,
            String status,
            String message) {

        this.eventType = eventType;
        this.contractCode = contractCode;
        this.roomId = roomId;
        this.tenantId = tenantId;
        this.status = status;
        this.message = message;
    }

    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
    }

    public String getContractCode() {
        return contractCode;
    }

    public void setContractCode(String contractCode) {
        this.contractCode = contractCode;
    }

    public Long getRoomId() {
        return roomId;
    }

    public void setRoomId(Long roomId) {
        this.roomId = roomId;
    }

    public Long getTenantId() {
        return tenantId;
    }

    public void setTenantId(Long tenantId) {
        this.tenantId = tenantId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
