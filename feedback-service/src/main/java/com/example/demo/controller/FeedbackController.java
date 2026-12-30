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
import com.example.demo.client.StationClient;
import com.example.demo.client.userClient;
import com.example.demo.dao.FeedbackRepository;
import com.example.demo.model.Feedback;
@RestController
@RequestMapping("/feedbacks")
public class FeedbackController {

	private final FeedbackRepository feedbackRepository;
	private final SessionClient sessionClient;
	private final StationClient stationClient;
	private final userClient userClient;
	public FeedbackController(FeedbackRepository feedbackRepository, SessionClient sessionClient,
			StationClient stationClient, com.example.demo.client.userClient userClient) {
		super();
		this.feedbackRepository = feedbackRepository;
		this.sessionClient = sessionClient;
		this.stationClient = stationClient;
		this.userClient = userClient;
	}
	@PostMapping
	public ResponseEntity<Feedback> addFeedback(@RequestBody Feedback feedback)
	{
		try
		{
			userClient.getUserById(feedback.getUserId());
			sessionClient.getSessionById(feedback.getSessionId());
			stationClient.getStationById(feedback.getStationId());
		}
		catch(Exception e)
		{
		return ResponseEntity.notFound().build();
		}
		feedback.setFeedbackDate(LocalDate.now());
		Feedback feedback1=feedbackRepository.save(feedback);
		return new ResponseEntity(feedback1,HttpStatus.CREATED);
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<Feedback> getFeedbackById(@PathVariable("id") int id)
	{
		Feedback feedback=feedbackRepository.findById(id).orElse(null);
		if(feedback==null)
		{
		return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(feedback);
	}
	
	@GetMapping
	public ResponseEntity<List<Feedback>> getAllFeedback()
	{
		List feedbacks=feedbackRepository.findAll();
		if(feedbacks==null)
		{
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(feedbacks);
	}
	
	@PutMapping("/{id}")
	public ResponseEntity<Feedback> updateFeedbackById(@PathVariable("id") long id,@RequestBody Feedback feedback)
	{
		int i=(int)id;
		feedback.setId(id);
		if(feedbackRepository.existsById(i))
		{
			try
			{
				userClient.getUserById(feedback.getUserId());
				stationClient.getStationById(feedback.getStationId());
				sessionClient.getSessionById(feedback.getSessionId());
			}
			catch(Exception e)
			{
				return ResponseEntity.notFound().build();
			}
			feedback.setFeedbackDate(LocalDate.now());
			Feedback feedback1=feedbackRepository.save(feedback);
			return ResponseEntity.ok(feedback1);
		}
		return ResponseEntity.notFound().build();
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteFeedbackById(@PathVariable("id") int id)
	{
		if(feedbackRepository.existsById(id))
		{
			feedbackRepository.deleteById(id);
			return ResponseEntity.noContent().build();
		}
		return ResponseEntity.notFound().build();
	}
	
	
}
