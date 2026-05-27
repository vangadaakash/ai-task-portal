package com.futuretransformation.taskportal.repository;

import com.futuretransformation.taskportal.entity.Task;
import com.futuretransformation.taskportal.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByUserOrderByCreatedAtDesc(User user);
    List<Task> findByUserAndStatus(User user, String status);
}
