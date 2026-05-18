package com.cascadeAI.Orchestrator.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class PrCreatedMessage {
    private String runId;
    private String prUrl;
    private Integer prNumber;
    private String branchName;
    private String repoFullName;
    private String diffSummary;
}
