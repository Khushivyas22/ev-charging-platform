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
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dao.StationRepository;
import com.example.demo.model.Station;


@RestController
@RequestMapping("/stations")
public class StationController {

	private final StationRepository stationRepository;

	public StationController(StationRepository stationRepository) {
		super();
		this.stationRepository = stationRepository;
	}
	
	
	@PostMapping
	public ResponseEntity<Station> addStation(@RequestBody Station station)
	{
		Station station1=stationRepository.save(station);
		return ResponseEntity.ok(station1);
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<Station> getStationById(@PathVariable("id") int id)
	{
		Station station=stationRepository.findById(id).orElse(null);
		if(station==null)
		{
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(station);
	}
	
	@GetMapping
	public ResponseEntity<List<Station>> getAllStation()
	{
		List station =stationRepository.findAll();
		if(station==null)
		{
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(station);
	}
	
	@PutMapping("/{id}")
	public ResponseEntity<Station> updateStationById(@PathVariable("id") int id,@RequestBody Station station)
	{
		if(stationRepository.existsById(id))
		{
		station.setId((long)id);
		Station station1=stationRepository.save(station);
		return  ResponseEntity.ok(station1);
		}
		return ResponseEntity.notFound().build();
	}
	
	
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteStationById(@PathVariable("id") int id)
	{
		if(stationRepository.existsById(id))
		{
			stationRepository.deleteById(id);
			return ResponseEntity.noContent().build();
		}
		return ResponseEntity.notFound().build();
		
		
		
	}
	
	
	
	
	
	
	
	
	
	
}
