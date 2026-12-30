package com.example.demo.controller;

import java.time.LocalDate;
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

import com.example.demo.client.StationClient;
import com.example.demo.client.UserClient;
import com.example.demo.client.VehicleClient;
import com.example.demo.dao.SlotBookingRepository;
import com.example.demo.dto.StationDto;
import com.example.demo.dto.UserDto;
import com.example.demo.dto.VehicleDto;
import com.example.demo.model.SlotBooking;

@RestController
@RequestMapping("/slot-bookings") 
public class SlotBookingController {

	private final SlotBookingRepository bookingRepository;
	private final UserClient userClient;
	private final VehicleClient vehicleClient;
	private final StationClient stationClient;
	public SlotBookingController(SlotBookingRepository bookingRepository, UserClient userClient,
			VehicleClient vehicleClient, StationClient stationClient) {
		super();
		this.bookingRepository = bookingRepository;
		this.userClient = userClient;
		this.vehicleClient = vehicleClient;
		this.stationClient = stationClient;
	}
	
	@PostMapping
	public ResponseEntity<SlotBooking> addBooking(@RequestBody SlotBooking slot) {

	   

	    try {
	        userClient.getUserById(slot.getUserId());
	        

	        vehicleClient.getVehicleById(slot.getVehicleId());
	        

	        stationClient.getStationById(slot.getStationId());
	        

	        slot.setBookingDate(LocalDate.now());

	        SlotBooking saved = bookingRepository.save(slot);

	        return ResponseEntity.status(HttpStatus.CREATED).body(saved);

	    } catch (Exception e) {
	        return ResponseEntity.notFound().build();
	        		}
	}
	@GetMapping("/{id}")
	public ResponseEntity<SlotBooking> getBookingById(@PathVariable("id") int id)
	{  
		SlotBooking slot=bookingRepository.findById(id).orElse(null);
		if(slot==null)
		{
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(slot);
		
		
	}
	@GetMapping
	public ResponseEntity<List<SlotBooking>> getAllSlotBooking()
	{
		List<SlotBooking> slots=bookingRepository.findAll();
		if(slots==null)
		{
			return  ResponseEntity.notFound().build();
			
		}
		return ResponseEntity.ok(slots);
	}
	
	
	@PutMapping("/{id}")
	public ResponseEntity<SlotBooking> updateBooking(@PathVariable("id") int id,@RequestBody SlotBooking slot)
	{
		if(bookingRepository.existsById(id))
		{
			try {
				userClient.getUserById(slot.getUserId());
				vehicleClient.getVehicleById(slot.getVehicleId());
				stationClient.getStationById(slot.getStationId());
				 slot.setId((long)id);
				slot.setBookingDate(LocalDate.now());
				 SlotBooking slot1=bookingRepository.save(slot);
				 return ResponseEntity.ok(slot1);
				
			}
			catch(Exception e)
			{
				
				return ResponseEntity.notFound().build();	
			}
		}
		return ResponseEntity.notFound().build();
			
			
		}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteSlotById(@PathVariable("id") int id)
	{
		
		if(bookingRepository.existsById(id))
		{
			bookingRepository.deleteById(id);
			return ResponseEntity.noContent().build();
		}
		return ResponseEntity.notFound().build();
	}
		
	}
	
	
	
	
	

