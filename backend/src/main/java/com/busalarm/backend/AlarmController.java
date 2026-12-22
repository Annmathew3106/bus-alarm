package com.busalarm.backend;

import java.util.ArrayList;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping("/alarms")
public class AlarmController {
  private AlarmService service;
  AlarmController(AlarmService service){
    this.service=service;
  }
    
  @GetMapping("/display")
  public ArrayList <AlarmData> getMethodName() {
      return service.showAlarms();
  }

  @PostMapping("/add")
  public void postMethodName(@RequestBody AlarmData a){
      service.add(a);
  }
  
  
}
