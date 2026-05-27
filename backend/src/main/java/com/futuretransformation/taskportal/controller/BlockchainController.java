package com.futuretransformation.taskportal.controller;

import com.futuretransformation.taskportal.entity.TaskBlockchainBlock;
import com.futuretransformation.taskportal.service.BlockchainService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/blockchain")
@Tag(name = "Blockchain Ledger", description = "Immutable blockchain audit trail for task state changes")
public class BlockchainController {

    @Autowired
    private BlockchainService blockchainService;

    @GetMapping
    @Operation(summary = "Get full blockchain ledger", description = "Retrieve the complete immutable blockchain ledger containing all task mutations")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Blockchain ledger retrieved successfully",
            content = @Content(mediaType = "application/json", schema = @Schema(implementation = TaskBlockchainBlock.class)))
    })
    public ResponseEntity<List<TaskBlockchainBlock>> getFullLedger() {
        List<TaskBlockchainBlock> ledger = blockchainService.getFullLedger();
        return ResponseEntity.ok(ledger);
    }

    @GetMapping("/task/{taskId}")
    @Operation(summary = "Get task history", description = "Retrieve blockchain history for a specific task showing all state changes")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Task history retrieved successfully",
            content = @Content(mediaType = "application/json", schema = @Schema(implementation = TaskBlockchainBlock.class))),
        @ApiResponse(responseCode = "404", description = "Task not found")
    })
    public ResponseEntity<List<TaskBlockchainBlock>> getTaskHistory(
            @Parameter(description = "Task ID", example = "1", required = true)
            @PathVariable Long taskId) {
        List<TaskBlockchainBlock> history = blockchainService.getTaskHistory(taskId);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/verify")
    @Operation(summary = "Verify blockchain integrity", description = "Run cryptographic verification to ensure blockchain chain is valid and unaltered")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Verification complete",
            content = @Content(mediaType = "application/json", schema = @Schema(example = "{\"verified\": true, \"status\": \"Integrity Secure\", \"message\": \"All blocks verified successfully\"}")))
    })
    public ResponseEntity<Map<String, Object>> verifyBlockchainLedger() {
        Map<String, Object> verifyResult = blockchainService.verifyChain();
        return ResponseEntity.ok(verifyResult);
    }
}
