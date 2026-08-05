package com.learning.backend.config;

import com.learning.backend.entity.Todo;
import com.learning.backend.repository.TodoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initTodos(TodoRepository todoRepository) {
        return args -> {
            if (todoRepository.count() == 0) {
                todoRepository.save(Todo.builder()
                        .title("搭建前后端项目")
                        .description("完成 React + Spring Boot 基础脚手架")
                        .completed(true)
                        .build());
                todoRepository.save(Todo.builder()
                        .title("联调 API")
                        .description("前端通过 Axios 调用后端 Todo 接口")
                        .completed(false)
                        .build());
                todoRepository.save(Todo.builder()
                        .title("阅读 Swagger 文档")
                        .description("访问 /swagger-ui.html 查看接口说明")
                        .completed(false)
                        .build());
            }
        };
    }
}
