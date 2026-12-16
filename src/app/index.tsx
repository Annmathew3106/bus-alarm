
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const [destination, setDestination] = useState('');
  const [selectedDestination, setSelectedDestination] = useState('');

  function handleSelectDestination() {
    if (destination.trim() === '') {
      alert('Please enter a destination');
      return;
    }

    setSelectedDestination(destination.trim());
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

      {/* Destination search */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search destination..."
        placeholderTextColor="#888"
        value={destination}
        onChangeText={setDestination}
      />

      {/* Map placeholder */}
      <View style={styles.mapContainer}>
        <Text style={styles.mapTitle}>Map Area</Text>
        <Text style={styles.mapText}>
          Your map will appear here.
        </Text>
        <Text style={styles.mapText}>
          Later, you can tap the map to select a destination.
        </Text>
      </View>

      {/* Selected destination */}
      <View style={styles.destinationBox}>
        <Text style={styles.destinationLabel}>
          Selected Destination
        </Text>

        <Text style={styles.destinationText}>
          {selectedDestination || 'No destination selected'}
        </Text>
      </View>

      {/* Select destination button */}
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
    padding: 15,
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

  destinationBox: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },

  destinationLabel: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 7,
  },

  destinationText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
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
