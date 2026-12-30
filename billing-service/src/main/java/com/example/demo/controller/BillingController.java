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

import com.example.demo.client.SessionClient;
import com.example.demo.client.UserClient;
import com.example.demo.dao.BillingRepository;
import com.example.demo.model.Billing;

import jakarta.ws.rs.Path;

@RestController
@RequestMapping("/bills")
public class BillingController {

	private final BillingRepository billingRepository;
	private final SessionClient sessionClient;
	private final UserClient userClient;
	public BillingController(BillingRepository billingRepository, SessionClient sessionClient, UserClient userClient) {
		super();
		this.billingRepository = billingRepository;
		this.sessionClient = sessionClient;
		this.userClient = userClient;
	}
	
	@PostMapping
	public ResponseEntity<Billing> addBilling(@RequestBody Billing billing)
	{
		try
		{
			userClient.getUserById(billing.getUserId());
			sessionClient.getSlotBookingById(billing.getSessionId());
		}catch(Exception e)
		{
			return ResponseEntity.notFound().build();
		}
		
		billing.setBillingDate(LocalDate.now());
		Billing bills=billingRepository.save(billing);
		return new ResponseEntity(bills,HttpStatus.CREATED);
		
	}
	
	
	@GetMapping("/{id}")
	public ResponseEntity<Billing> getBillingById(@PathVariable("id") int id)
	{
	  Billing bill=billingRepository.findById(id).orElse(null);
	  if(bill==null)
	  {
		  return ResponseEntity.notFound().build();
	  }
		return ResponseEntity.ok(bill);

	}
	
	@GetMapping
	public ResponseEntity<List<Billing>> getAllBilling(){
		List<Billing> bills=billingRepository.findAll();
		if(bills==null)
		{
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(bills);
	}
	@PutMapping("/{id}")
	public ResponseEntity<Billing> updateBillingById(@PathVariable("id") int id,@RequestBody Billing billing)
	{
		billing.setId((long)id);
		if(billingRepository.existsById(id))
		{
			try
			{
				userClient.getUserById(billing.getUserId());
				sessionClient.getSlotBookingById(billing.getSessionId());
				
			}catch(Exception e)
			{
				return ResponseEntity.notFound().build();
			}
			
			billing.setBillingDate(LocalDate.now());
			Billing bill=billingRepository.save(billing);
			return ResponseEntity.ok(bill);
			
		}
		
		return ResponseEntity.notFound().build();
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteBillingById(@PathVariable("id") int id)
	{
		if(billingRepository.existsById(id))
		{
			billingRepository.deleteById(id);
			return ResponseEntity.noContent().build();
		}
		return ResponseEntity.notFound().build();
	}
	
	
	
}
