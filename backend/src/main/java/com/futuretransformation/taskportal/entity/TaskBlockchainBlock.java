package com.futuretransformation.taskportal.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "blockchain_blocks")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskBlockchainBlock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "block_index", nullable = false)
    private Long blockIndex; // Sequential index

    @Column(name = "task_id", nullable = false)
    private Long taskId;

    @Column(name = "task_title", nullable = false)
    private String taskTitle;

    @Column(nullable = false)
    private String action; // CREATE, UPDATE, STATUS_CHANGE, DELETE

    @Column(length = 4000, nullable = false)
    private String details; // Custom action details or JSON representation

    @Column(name = "previous_hash", nullable = false)
    private String previousHash;

    @Column(nullable = false)
    private String hash; // Current block hash: SHA-256 of blockIndex + taskId + action + details + previousHash + timestamp

    @Column(nullable = false)
    private Long timestamp; // Epoch millisecond timestamp
}
