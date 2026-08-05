package com.learning.backend.controller;

import com.learning.backend.dto.ApiResponse;
import com.learning.backend.dto.TodoRequest;
import com.learning.backend.dto.TodoResponse;
import com.learning.backend.service.TodoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TodoController {

    private final TodoService todoService;

    @GetMapping("/health")
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of(
                "status", "UP",
                "service", "learning-backend"
        ));
    }

    @GetMapping("/todos")
    public ApiResponse<List<TodoResponse>> list() {
        return ApiResponse.ok(todoService.findAll());
    }

    @GetMapping("/todos/{id}")
    public ApiResponse<TodoResponse> get(@PathVariable Long id) {
        return ApiResponse.ok(todoService.findById(id));
    }

    @PostMapping("/todos")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TodoResponse> create(@Valid @RequestBody TodoRequest request) {
        return ApiResponse.ok("创建成功", todoService.create(request));
    }

    @PutMapping("/todos/{id}")
    public ApiResponse<TodoResponse> update(@PathVariable Long id,
                                            @Valid @RequestBody TodoRequest request) {
        return ApiResponse.ok("更新成功", todoService.update(id, request));
    }

    @DeleteMapping("/todos/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        todoService.delete(id);
        return ApiResponse.ok("删除成功", null);
    }
}
