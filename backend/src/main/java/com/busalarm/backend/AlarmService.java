package com.busalarm.backend;

import java.util.ArrayList;

import org.springframework.stereotype.Service;
@Service
public class AlarmService {

  ArrayList <AlarmData> alarms=new ArrayList<>();
  public void add(AlarmData a){
      alarms.add(a);
  }
  public ArrayList <AlarmData> showAlarms(){
    return alarms;
  }
}
