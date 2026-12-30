package com.example.demo.controller;


import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dao.UserRepository;
import com.example.demo.model.User;

@RestController
@RequestMapping("/users")
public class UserController {

	
	private final UserRepository userRepository;

	public UserController(UserRepository userRepository) {
		super();
		this.userRepository = userRepository;
		
	}
	@PostMapping
	public ResponseEntity<User> registerUser(@RequestBody User user)
	{
		User user1=userRepository.save(user);
		return new ResponseEntity(user1,HttpStatus.CREATED);
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<User> getUserById(@PathVariable("id") long id)
	{
		int i=(int) id;
		User user=userRepository.findById(i).orElse(null);
		if(user==null)
		{
			return ResponseEntity.notFound().build();
		}
		
		return ResponseEntity.ok(user);
	}
	
	@GetMapping
	public ResponseEntity<List<User>> gerAllUser()
	{
		List<User> user=userRepository.findAll();
		if(user==null)
		{
			return ResponseEntity.notFound().build();
			
		}
		return ResponseEntity.ok(user);
	}
	
	@PutMapping("/{id}")
	public ResponseEntity<User> updateUserById(@PathVariable("id") int id,@RequestBody User user)
	{
		
		int x=id;
		if(userRepository.existsById(x))
		{
		user.setId((long) x);
		User user1=userRepository.save(user);
		return ResponseEntity.ok(user1);
		}
		return ResponseEntity.notFound().build();
	}
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteUserById(@PathVariable("id") int id)
	{
		if(userRepository.existsById(id))
		{
		userRepository.deleteById(id);
		return ResponseEntity.noContent().build();
		}
		return ResponseEntity.notFound().build();
	}
	
}
