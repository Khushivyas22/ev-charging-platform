package com.example.demo.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.example.demo.dto.UserDto;



@FeignClient(name = "user-service")
public interface userClient {

	@GetMapping("/users/{id}")
	public UserDto getUserById(@PathVariable("id") long id);
}
