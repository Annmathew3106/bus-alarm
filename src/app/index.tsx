
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import * as Location from 'expo-location';
import { useEffect, useRef } from 'react';
import MapView, { Marker, Region } from 'react-native-maps';


export default function HomeScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const [destination, setDestination] = useState('');

  const [startRegion, setStartRegion] = useState<Region | null>(null);
  const [pin, setPin] = useState<{ latitude: number; longitude: number } | null>(null);


useEffect(() => {
    async function findUser() {
      const fallback = { latitude: 22, longitude: 79, latitudeDelta: 25, longitudeDelta: 25 };
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setStartRegion(fallback);
          return;
        }
        const { coords } = await Location.getCurrentPositionAsync({});
        setStartRegion({
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.004,
          longitudeDelta: 0.004,
        });
      } catch {
        setStartRegion(fallback);
      }
    }
    findUser();
  }, []);

  async function handleSearch() {
    if (destination.trim() === '') return;
    try {
      const results = await Location.geocodeAsync(destination.trim());
      if (results.length === 0) {
        alert('Place not found');
        return;
      }
      const { latitude, longitude } = results[0];
      setPin({ latitude, longitude });
      mapRef.current?.animateToRegion(
        { latitude, longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 },
        1000
      );
    } catch {
      alert('Search failed');
    }
  }


  function handleSelectDestination() {
    if (!pin) {
      alert('Please search for a destination first');
      return;
    }

    router.push({
      pathname: '/alarm-options',
      params: {
        destination: destination.trim(),
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.appName}>BusAlarm</Text>

      <Text style={styles.heading}>
        Where are you going?
      </Text>

      <Text style={styles.subtitle}>
        Select your destination to set a travel alarm.
      </Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Search destination..."
        placeholderTextColor="#888"
        value={destination}
        onChangeText={(text) => {
                setDestination(text);
                setPin(null);
        }}
       returnKeyType="search"
      onSubmitEditing={handleSearch}
      />

    <View style={styles.mapContainer}>
        {startRegion ? (
          <MapView
            ref={mapRef}
            style={{ width: '100%', height: '100%' }}
            initialRegion={startRegion}
            showsUserLocation
          >
            {pin && <Marker coordinate={pin} title={destination} />}
          </MapView>
        ) : (
          <Text>Finding your location...</Text>
        )}
      </View>

      <Pressable
        style={styles.button}
        onPress={handleSelectDestination}
      >
        <Text style={styles.buttonText}>
          Select Destination
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
    padding: 20,
  },

  appName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 35,
  },

  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
    marginBottom: 22,
  },

  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
  },

  mapContainer: {
    flex: 1,
    minHeight: 220,
    backgroundColor: '#E2E8F0',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden'
  },

  mapTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 10,
  },

  mapText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 5,
  },

  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
