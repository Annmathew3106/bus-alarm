package com.busalarm.backend;



public class AlarmData {
  private String type;
  private int radius;
  private int longitude;
  private int latitude;
  

  public int getLatitude() { return latitude; }
    public int getLongitude() { return longitude; }

    public int getradius() { return radius; }
    public String getType() { return type; }

    public void setLatitude(int latitude) { this.latitude = latitude; }
    public void setLongitude(int longitude) { this.longitude = longitude; }

    public void setradius(int radius) { this.radius = radius; }
    public void setType(String type) { this.type = type; }
}

