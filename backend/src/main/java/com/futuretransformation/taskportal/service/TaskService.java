package com.futuretransformation.taskportal.service;

import com.futuretransformation.taskportal.dto.TaskRequest;
import com.futuretransformation.taskportal.dto.TaskResponse;
import com.futuretransformation.taskportal.entity.Task;
import com.futuretransformation.taskportal.entity.TaskPriority;
import com.futuretransformation.taskportal.entity.TaskStatus;
import com.futuretransformation.taskportal.entity.User;
import com.futuretransformation.taskportal.exception.ResourceNotFoundException;
import com.futuretransformation.taskportal.exception.UnauthorizedException;
import com.futuretransformation.taskportal.repository.TaskRepository;
import com.futuretransformation.taskportal.repository.UserRepository;
import com.futuretransformation.taskportal.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BlockchainService blockchainService;

    private TaskResponse mapToResponse(Task task) {
        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .priority(task.getPriority().name())
                .status(task.getStatus().name())
                .dueDate(task.getDueDate())
                .estimatedEffort(task.getEstimatedEffort())
                .createdAt(task.getCreatedAt())
                .userId(task.getUser().getId())
                .build();
    }

    private User getUserFromPrincipal(UserPrincipal currentUser) {
        return userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + currentUser.getId()));
    }

    public List<TaskResponse> getAllTasks(UserPrincipal currentUser) {
        User user = getUserFromPrincipal(currentUser);
        List<Task> tasks = taskRepository.findByUserOrderByCreatedAtDesc(user);
        return tasks.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public TaskResponse getTaskById(Long id, UserPrincipal currentUser) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        if (!task.getUser().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("You are not authorized to view this task");
        }

        return mapToResponse(task);
    }

    @Transactional
    public TaskResponse createTask(TaskRequest request, UserPrincipal currentUser) {
        User user = getUserFromPrincipal(currentUser);

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .priority(TaskPriority.valueOf(request.getPriority().toUpperCase()))
                .status(TaskStatus.valueOf(request.getStatus().toUpperCase()))
                .dueDate(request.getDueDate())
                .estimatedEffort(request.getEstimatedEffort())
                .user(user)
                .build();

        Task savedTask = taskRepository.save(task);

        // Log transaction to Blockchain
        String details = String.format("{\"title\":\"%s\",\"status\":\"%s\",\"priority\":\"%s\",\"estimatedEffort\":\"%s\"}",
                savedTask.getTitle(), savedTask.getStatus().name(), savedTask.getPriority().name(), savedTask.getEstimatedEffort());
        blockchainService.logTransaction(savedTask.getId(), savedTask.getTitle(), "TASK_CREATED", details);

        return mapToResponse(savedTask);
    }

    @Transactional
    public TaskResponse updateTask(Long id, TaskRequest request, UserPrincipal currentUser) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        if (!task.getUser().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("You are not authorized to modify this task");
        }

        TaskStatus oldStatus = task.getStatus();
        TaskStatus newStatus = TaskStatus.valueOf(request.getStatus().toUpperCase());
        
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setPriority(TaskPriority.valueOf(request.getPriority().toUpperCase()));
        task.setStatus(newStatus);
        task.setDueDate(request.getDueDate());
        task.setEstimatedEffort(request.getEstimatedEffort());

        Task updatedTask = taskRepository.save(task);

        // Choose Blockchain action based on whether the status changed
        String action = "TASK_UPDATED";
        if (!oldStatus.equals(newStatus)) {
            action = "STATUS_CHANGED";
        }

        String details = String.format("{\"title\":\"%s\",\"status\":\"%s\",\"priority\":\"%s\",\"oldStatus\":\"%s\",\"estimatedEffort\":\"%s\"}",
                updatedTask.getTitle(), updatedTask.getStatus().name(), updatedTask.getPriority().name(), oldStatus.name(), updatedTask.getEstimatedEffort());
        blockchainService.logTransaction(updatedTask.getId(), updatedTask.getTitle(), action, details);

        return mapToResponse(updatedTask);
    }

    @Transactional
    public void deleteTask(Long id, UserPrincipal currentUser) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        if (!task.getUser().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("You are not authorized to delete this task");
        }

        taskRepository.delete(task);

        // Log delete transaction to Blockchain
        String details = String.format("{\"title\":\"%s\",\"deleted\":true}", task.getTitle());
        blockchainService.logTransaction(task.getId(), task.getTitle(), "TASK_DELETED", details);
    }
}
