package com.futuretransformation.taskportal.repository;

import com.futuretransformation.taskportal.entity.TaskBlockchainBlock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BlockchainRepository extends JpaRepository<TaskBlockchainBlock, Long> {
    List<TaskBlockchainBlock> findAllByOrderByBlockIndexAsc();
    List<TaskBlockchainBlock> findByTaskIdOrderByBlockIndexAsc(Long taskId);
    Optional<TaskBlockchainBlock> findFirstByOrderByBlockIndexDesc();
}
