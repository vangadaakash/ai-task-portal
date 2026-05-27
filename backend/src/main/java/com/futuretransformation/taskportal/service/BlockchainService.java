package com.futuretransformation.taskportal.service;

import com.futuretransformation.taskportal.entity.TaskBlockchainBlock;
import com.futuretransformation.taskportal.repository.BlockchainRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class BlockchainService {

    @Autowired
    private BlockchainRepository blockchainRepository;

    private static String calculateSHA256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException("Error calculating SHA-256 hash", e);
        }
    }

    public String calculateBlockHash(Long index, Long taskId, String taskTitle, String action, String details, String previousHash, Long timestamp) {
        String dataToHash = index + ":" + taskId + ":" + taskTitle + ":" + action + ":" + details + ":" + previousHash + ":" + timestamp;
        return calculateSHA256(dataToHash);
    }

    @Transactional
    public TaskBlockchainBlock logTransaction(Long taskId, String taskTitle, String action, String details) {
        Optional<TaskBlockchainBlock> latestBlockOpt = blockchainRepository.findFirstByOrderByBlockIndexDesc();
        
        long nextIndex = 0;
        String previousHash = "0000000000000000000000000000000000000000000000000000000000000000"; // Genesis previous hash
        
        if (latestBlockOpt.isPresent()) {
            TaskBlockchainBlock latestBlock = latestBlockOpt.get();
            nextIndex = latestBlock.getBlockIndex() + 1;
            previousHash = latestBlock.getHash();
        }

        long timestamp = System.currentTimeMillis();
        String currentHash = calculateBlockHash(nextIndex, taskId, taskTitle, action, details, previousHash, timestamp);

        TaskBlockchainBlock newBlock = TaskBlockchainBlock.builder()
                .blockIndex(nextIndex)
                .taskId(taskId)
                .taskTitle(taskTitle)
                .action(action)
                .details(details)
                .previousHash(previousHash)
                .hash(currentHash)
                .timestamp(timestamp)
                .build();

        return blockchainRepository.save(newBlock);
    }

    public List<TaskBlockchainBlock> getFullLedger() {
        return blockchainRepository.findAllByOrderByBlockIndexAsc();
    }

    public List<TaskBlockchainBlock> getTaskHistory(Long taskId) {
        return blockchainRepository.findByTaskIdOrderByBlockIndexAsc(taskId);
    }

    public Map<String, Object> verifyChain() {
        Map<String, Object> result = new HashMap<>();
        List<TaskBlockchainBlock> chain = blockchainRepository.findAllByOrderByBlockIndexAsc();
        
        if (chain.isEmpty()) {
            result.put("isValid", true);
            result.put("message", "Blockchain is empty. Integrity verified.");
            result.put("totalBlocks", 0);
            return result;
        }

        for (int i = 0; i < chain.size(); i++) {
            TaskBlockchainBlock currentBlock = chain.get(i);
            
            // 1. Recalculate and verify hash of the current block
            String calculatedHash = calculateBlockHash(
                    currentBlock.getBlockIndex(),
                    currentBlock.getTaskId(),
                    currentBlock.getTaskTitle(),
                    currentBlock.getAction(),
                    currentBlock.getDetails(),
                    currentBlock.getPreviousHash(),
                    currentBlock.getTimestamp()
            );

            if (!currentBlock.getHash().equals(calculatedHash)) {
                result.put("isValid", false);
                result.put("message", "Tampering detected: Block index " + currentBlock.getBlockIndex() + " has invalid hash. Recalculated hash does not match stored hash.");
                result.put("corruptedBlockIndex", currentBlock.getBlockIndex());
                return result;
            }

            // 2. Check if previous hash links match
            if (i > 0) {
                TaskBlockchainBlock previousBlock = chain.get(i - 1);
                if (!currentBlock.getPreviousHash().equals(previousBlock.getHash())) {
                    result.put("isValid", false);
                    result.put("message", "Tampering detected: Block index " + currentBlock.getBlockIndex() + " has incorrect previous hash linkage.");
                    result.put("corruptedBlockIndex", currentBlock.getBlockIndex());
                    return result;
                }
            } else {
                // Genesis block previous hash check
                String genesisPreviousHash = "0000000000000000000000000000000000000000000000000000000000000000";
                if (!currentBlock.getPreviousHash().equals(genesisPreviousHash)) {
                    result.put("isValid", false);
                    result.put("message", "Tampering detected: Genesis block previous hash is corrupted.");
                    result.put("corruptedBlockIndex", 0L);
                    return result;
                }
            }
        }

        result.put("isValid", true);
        result.put("message", "Cryptographic ledger integrity verified. All " + chain.size() + " blocks are secure.");
        result.put("totalBlocks", chain.size());
        return result;
    }
}
