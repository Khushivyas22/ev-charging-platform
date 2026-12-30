package com.example.demo.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.client.UserClient;
import com.example.demo.dao.VehicleRepository;
import com.example.demo.dto.UserDto;
import com.example.demo.model.Vehicle;

@RestController
@RequestMapping("/vehicles")
public class VehicleController {

	private final VehicleRepository vehicleRepository;
	private final UserClient userClient;

	
	
	
	public VehicleController(VehicleRepository vehicleRepository, UserClient userClient) {
		super();
		this.vehicleRepository = vehicleRepository;
		this.userClient = userClient;
		
	}



	@PostMapping
	public ResponseEntity<Vehicle> registerVehicle(
			@RequestBody Vehicle vehicle)
	{
     
		try {
	      
			UserDto userdto = userClient.getUserById(vehicle.getUserId());
			
		Vehicle vehicle2=vehicleRepository.save(vehicle);
		
		return ResponseEntity.ok(vehicle2);
	}
		catch(Exception e)
		{
			return ResponseEntity.notFound().build();
		}
}
	
	
	@GetMapping("/{id}")
	public ResponseEntity<Vehicle> getvehicleById(@PathVariable("id") int id)	
	{
		if(vehicleRepository.existsById(id))
		{
			Vehicle vehicle=vehicleRepository.findById(id).orElse(null);

	return ResponseEntity.ok(vehicle);
		}
		return ResponseEntity.notFound().build();
	}
	
	@GetMapping
	public ResponseEntity<List<Vehicle>> getAllVehicle()
	{
		List vehicles=vehicleRepository.findAll();
		if(vehicles==null)
		{
			return ResponseEntity.notFound().build(); 
		}
		return ResponseEntity.ok(vehicles);
	}
	
	
	@PutMapping("/{id}")
	public ResponseEntity<Vehicle> updateVehicleById(@PathVariable("id") int id,@RequestBody Vehicle vehicle)
	{
		if(vehicleRepository.existsById(id))
		{
			try
			{
				userClient.getUserById(vehicle.getUserId());
			
			vehicle.setId((long) id);
			Vehicle vehicle1=vehicleRepository.save(vehicle);
			return ResponseEntity.ok(vehicle1);
			
		}catch(Exception e)
		{
			return ResponseEntity.notFound().build();
		}
		}
		return ResponseEntity.notFound().build();
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteVehicleById(@PathVariable("id") int id)
	{
		if(vehicleRepository.existsById(id))
		{
			vehicleRepository.deleteById(id);
			return ResponseEntity.noContent().build();
		}
		
		return ResponseEntity.notFound().build();
	}
	
	
	
	
}
