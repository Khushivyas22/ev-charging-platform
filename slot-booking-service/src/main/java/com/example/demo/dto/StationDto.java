package com.example.demo.dto;

public class StationDto {

	private Long id;
	private String statioName;
	private String location;
	private String chargerType;
	private Double powerRatingKw;
	private Double ratePerUnit;
	private String status;
	public Long getId() {
		return id;
	}
	public void setId(Long id) {
		this.id = id;
	}
	public String getStatioName() {
		return statioName;
	}
	public void setStatioName(String statioName) {
		this.statioName = statioName;
	}
	public String getLocation() {
		return location;
	}
	public void setLocation(String location) {
		this.location = location;
	}
	public String getChargerType() {
		return chargerType;
	}
	public void setChargerType(String chargerType) {
		this.chargerType = chargerType;
	}
	public Double getPowerRatingKw() {
		return powerRatingKw;
	}
	public void setPowerRatingKw(Double powerRatingKw) {
		this.powerRatingKw = powerRatingKw;
	}
	public Double getRatePerUnit() {
		return ratePerUnit;
	}
	public void setRatePerUnit(Double ratePerUnit) {
		this.ratePerUnit = ratePerUnit;
	}
	public String getStatus() {
		return status;
	}
	public void setStatus(String status) {
		this.status = status;
	}
	
}
