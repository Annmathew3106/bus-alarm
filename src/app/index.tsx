
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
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


  async function handleSelectDestination() {
    if (!pin) {
      alert('Please search for a destination first');
      return;
    }

    try {
      const results = await Location.geocodeAsync(
        destination.trim()
      );

      if (results.length === 0) {
        alert('Place not found');
        return;
      }

      const { latitude, longitude } = results[0];

      setPin({ latitude, longitude });

      mapRef.current?.animateToRegion(
        {
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000
      );
    } catch (error) {
      console.log('Destination search error:', error);
      alert('Search failed. Please try again.');
    }
  }

  // Select a location by tapping the map
  async function handleMapPress(
    latitude: number,
    longitude: number
  ) {
    setPin({ latitude, longitude });

    try {
      const addresses =
        await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

      if (addresses.length > 0) {
        const place = addresses[0];

        // Get street number and street name
        const streetAddress = [
          place.streetNumber,
          place.street,
        ]
          .filter(Boolean)
          .join(' ');

        // Get locality details
        const locality = [
          place.district,
          place.city,
        ]
          .filter(Boolean)
          .filter(
            (value, index, array) =>
              array.indexOf(value) === index
          )
          .join(', ');

        // Combine address details
        const finalAddress = [
          streetAddress || place.name,
          locality,
        ]
          .filter(Boolean)
          .filter(
            (value, index, array) =>
              array.indexOf(value) === index
          )
          .join(', ');

        setDestination(
          finalAddress || 'Selected location'
        );
      } else {
        setDestination('Selected location');
      }
    } catch (error) {
      console.log('Reverse geocoding error:', error);
      setDestination('Selected location');
    }
  }

  // Continue to alarm options
  function handleSelectDestination() {
    if (!pin || !destination.trim()) {
      alert('Please select a destination first');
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
        Search or select your destination on the map.
      </Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Enter destination..."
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
        style={[
          styles.button,
          (!pin || !destination.trim()) &&
          styles.disabledButton,
        ]}
        onPress={handleSelectDestination}
        disabled={!pin || !destination.trim()}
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
    marginBottom: 20,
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
    marginBottom: 15,
  },

  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 10,
  },

  searchButton: {
    backgroundColor: '#334155',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },

  searchButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  mapContainer: {
    flex: 1,
    minHeight: 180,
    backgroundColor: '#E2E8F0',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden'
  },

  addressContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  addressLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 5,
  },

  addressText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },

  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },

  disabledButton: {
    opacity: 0.5,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
