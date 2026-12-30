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

import com.example.demo.client.SlotBookingClient;
import com.example.demo.client.StationClient;
import com.example.demo.client.VehicleClient;
import com.example.demo.dao.SessionRepository;
import com.example.demo.dto.SlotBookingDto;
import com.example.demo.dto.StationDto;
import com.example.demo.dto.VehicleDto;
import com.example.demo.model.Session;

@RestController
@RequestMapping("/sessions")
public class SessionController {

	private final SessionRepository sessionRepository;
	private final SlotBookingClient bookingClient;
	private final VehicleClient  vehicleClient;
	private final StationClient stationClient;
	
	



	public SessionController(SessionRepository sessionRepository, SlotBookingClient bookingClient,
			VehicleClient vehicleClient, StationClient stationClient) {
		super();
		this.sessionRepository = sessionRepository;
		this.bookingClient = bookingClient;
		this.vehicleClient = vehicleClient;
		this.stationClient = stationClient;
	}





	@PostMapping
	public ResponseEntity<Session> addSession(@RequestBody Session session)
	{
		
		

	    try {
	        VehicleDto vehicleDto =
	                vehicleClient.getvehicleById(session.getVehicleId());

	        if (vehicleDto == null)
	            return ResponseEntity.notFound().build();

	        SlotBookingDto bookingDto =
	                bookingClient.getBookingById(session.getBookingId());

	        if (bookingDto == null)
	            return ResponseEntity.notFound().build();

	        StationDto stationDto =
	                stationClient.getStationById(session.getStationId());

	        if (stationDto == null)
	            return ResponseEntity.notFound().build();

	        Session session1 = sessionRepository.save(session);

	        return new ResponseEntity<>(session1, HttpStatus.CREATED);

	    } catch (Exception e) {
	        return ResponseEntity.notFound().build();
	    }
		
	}
	@GetMapping("/{id}")
	public ResponseEntity<Session> getSessionById(@PathVariable("id") int id)
	{
		
		if(sessionRepository.existsById(id))
		{
			 Session session=sessionRepository.findById(id).orElse(null);
		  return ResponseEntity.ok(session);
		
		}
		return ResponseEntity.notFound().build();
		
	}
	@GetMapping
	public ResponseEntity<List<Session>> getAllSession()
	{
	   List session=sessionRepository.findAll();
	   if(session==null)
	   {
		return ResponseEntity.notFound().build();
	   }
	   return ResponseEntity.ok(session);
	}
	@PutMapping("/{id}")
	public ResponseEntity<Session> updateSessionById(@PathVariable("id") int id,@RequestBody Session session)
	{
		
		if(sessionRepository.existsById(id))
		{
			try
			{
			bookingClient.getBookingById(session.getBookingId());
			vehicleClient.getvehicleById(session.getVehicleId());
			stationClient.getStationById(session.getStationId());
			
			}
			catch(Exception e)
			{
				return ResponseEntity.notFound().build();
				
			}
			session.setId((long)id);
			
			Session session1=sessionRepository.save(session);
			return ResponseEntity.ok(session1);
			
		}
		
		
		return ResponseEntity.notFound().build();
		
		
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteSessionById(@PathVariable("id") int id)
	{
		if(sessionRepository.existsById(id))
		{
			sessionRepository.deleteById(id);
			return ResponseEntity.noContent().build();
		}
		return ResponseEntity.notFound().build();
	}
	
	
	
	
	
	
	
}
