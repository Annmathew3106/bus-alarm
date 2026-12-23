
import { useState, useEffect, useRef } from 'react';

import {
    View,
    Text,
    Pressable,
    StyleSheet,
    TextInput,
    ActivityIndicator,
    ScrollView,
    Keyboard,
    Alert,
} from 'react-native';

import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import * as Location from 'expo-location';

import MapView, {
    Marker,
    Region,
} from 'react-native-maps';

export default function AlarmOptionsScreen() {
    const { destination } = useLocalSearchParams<{
        destination: string;
    }>();

    const mapRef = useRef<MapView>(null);

    const [selectedOption, setSelectedOption] = useState('distance');
    const [radius, setRadius] = useState(2);

    const [mapRegion, setMapRegion] = useState<Region | null>(null);

    const [nearbySearch, setNearbySearch] = useState('');
    const [nearbyLocation, setNearbyLocation] = useState('');

    const [nearbyPin, setNearbyPin] = useState<{
        latitude: number;
        longitude: number;
    } | null>(null);

    const [loadingSearch, setLoadingSearch] = useState(false);

    // Load the selected destination automatically
    useEffect(() => {
        loadDestination();
    }, []);

    async function loadDestination() {
        try {
            if (!destination) {
                Alert.alert(
                    'Destination missing',
                    'Please select a destination on the Home screen.'
                );
                return;
            }

            const result = await Location.geocodeAsync(
                String(destination)
            );

            if (result.length === 0) {
                Alert.alert(
                    'Location not found',
                    'Unable to locate the selected destination.'
                );
                return;
            }

            const { latitude, longitude } = result[0];

            const region = {
                latitude,
                longitude,
                latitudeDelta: 0.015,
                longitudeDelta: 0.015,
            };

            setMapRegion(region);

            // Initially select the destination itself
            setNearbyPin({
                latitude,
                longitude,
            });

            setNearbyLocation(String(destination));
            setNearbySearch(String(destination));

        } catch (error) {
            console.log('Destination loading error:', error);

            Alert.alert(
                'Error',
                'Unable to load the destination on the map.'
            );
        }
    }

    // Get the address of a selected coordinate
    async function getAddress(
        latitude: number,
        longitude: number
    ) {
        try {
            const result = await Location.reverseGeocodeAsync({
                latitude,
                longitude,
            });

            if (result.length > 0) {
                const place = result[0];

                const streetAddress = [
                    place.streetNumber,
                    place.street,
                ]
                    .filter(Boolean)
                    .join(' ');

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

                const address =
                    finalAddress || 'Selected location';

                setNearbyLocation(address);
                setNearbySearch(address);

            } else {
                setNearbyLocation('Selected location');
                setNearbySearch('Selected location');
            }

        } catch (error) {
            console.log('Reverse geocoding error:', error);
            setNearbyLocation('Selected location');
        }
    }

    // Search for a nearby location
    async function handleNearbySearch() {
        if (!nearbySearch.trim()) {
            Alert.alert(
                'Enter a location',
                'Please enter a location to search.'
            );
            return;
        }

        try {
            Keyboard.dismiss();
            setLoadingSearch(true);

            const result = await Location.geocodeAsync(
                nearbySearch.trim()
            );

            if (result.length === 0) {
                Alert.alert(
                    'Location not found',
                    'Please try another location.'
                );
                return;
            }

            const { latitude, longitude } = result[0];

            const region = {
                latitude,
                longitude,
                latitudeDelta: 0.015,
                longitudeDelta: 0.015,
            };

            setMapRegion(region);

            setNearbyPin({
                latitude,
                longitude,
            });

            mapRef.current?.animateToRegion(region, 500);

            await getAddress(latitude, longitude);

        } catch (error) {
            console.log('Search error:', error);

            Alert.alert(
                'Search error',
                'Unable to search for this location.'
            );

        } finally {
            setLoadingSearch(false);
        }
    }

    // Select a location by tapping the map
    async function handleMapPress(event: any) {
        const { latitude, longitude } =
            event.nativeEvent.coordinate;

        setNearbyPin({
            latitude,
            longitude,
        });

        await getAddress(latitude, longitude);
    }

    // Confirm the alarm option
    function handleConfirm() {
        if (selectedOption === 'distance') {
            Alert.alert(
                'Alarm Set',
                `Your alarm will ring when you are approximately ${radius} km from ${destination}.`
            );
        } else {
            if (!nearbyPin) {
                Alert.alert(
                    'Select a location',
                    'Please search for or tap a location on the map.'
                );
                return;
            }

            Alert.alert(
                'Alarm Set',
                `Your alarm location is ${nearbyLocation}.`
            );
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={true}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                nestedScrollEnabled={true}
                overScrollMode="always"
            >
                <Text style={styles.heading}>
                    Alarm Options
                </Text>

                <Text style={styles.destination}>
                    Destination: {destination}
                </Text>

                {/* DISTANCE OPTION */}

                <Pressable
                    style={[
                        styles.optionCard,
                        selectedOption === 'distance' &&
                        styles.selectedCard,
                    ]}
                    onPress={() => setSelectedOption('distance')}
                >
                    <Text style={styles.optionTitle}>
                        Distance-based Alarm
                    </Text>

                    <Text style={styles.description}>
                        Get an alarm when you are near your destination.
                    </Text>

                    {selectedOption === 'distance' && (
                        <>
                            <Text style={styles.radiusLabel}>
                                Select distance radius
                            </Text>

                            <View style={styles.radiusContainer}>
                                <Pressable
                                    style={styles.radiusButton}
                                    onPress={() =>
                                        setRadius(previous =>
                                            Math.max(1, previous - 1)
                                        )
                                    }
                                >
                                    <Text style={styles.radiusButtonText}>
                                        -
                                    </Text>
                                </Pressable>

                                <Text style={styles.radiusValue}>
                                    {radius} km
                                </Text>

                                <Pressable
                                    style={styles.radiusButton}
                                    onPress={() =>
                                        setRadius(previous =>
                                            Math.min(20, previous + 1)
                                        )
                                    }
                                >
                                    <Text style={styles.radiusButtonText}>
                                        +
                                    </Text>
                                </Pressable>
                            </View>
                        </>
                    )}
                </Pressable>

                {/* NEARBY LOCATION OPTION */}

                <Pressable
                    style={[
                        styles.optionCard,
                        selectedOption === 'nearby' &&
                        styles.selectedCard,
                    ]}
                    onPress={() => setSelectedOption('nearby')}
                >
                    <Text style={styles.optionTitle}>
                        Choose a nearby location
                    </Text>

                    <Text style={styles.description}>
                        Select a specific place near your destination
                        where you want the alarm to ring.
                    </Text>
                </Pressable>

                {/* NEARBY LOCATION CONTENT */}

                {selectedOption === 'nearby' && (
                    <View style={styles.nearbyContainer}>

                        <Text style={styles.sectionTitle}>
                            Select your nearby location
                        </Text>

                        <View style={styles.searchContainer}>
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search for a nearby place"
                                value={nearbySearch}
                                onChangeText={setNearbySearch}
                                onSubmitEditing={handleNearbySearch}
                                returnKeyType="search"
                            />
                        </View>

                        <Pressable
                            style={styles.searchButton}
                            onPress={handleNearbySearch}
                            disabled={loadingSearch}
                        >
                            {loadingSearch ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.buttonText}>
                                    Search
                                </Text>
                            )}
                        </Pressable>

                        <Text style={styles.mapInstruction}>
                            Drag the map to move it, pinch to zoom in or out,
                            and tap to choose another location.
                        </Text>

                        {/* MAP */}

                        <View style={styles.mapContainer}>
                            {mapRegion ? (
                                <MapView
                                    ref={mapRef}
                                    style={styles.map}
                                    initialRegion={mapRegion}
                                    onPress={handleMapPress}
                                    scrollEnabled={true}
                                    zoomEnabled={true}
                                    rotateEnabled={false}
                                    pitchEnabled={false}
                                    onMapReady={() => {
                                        if (mapRegion) {
                                            mapRef.current?.animateToRegion(
                                                mapRegion,
                                                500
                                            );
                                        }
                                    }}
                                >
                                    {nearbyPin && (
                                        <Marker
                                            coordinate={nearbyPin}
                                            title="Selected Location"
                                        />
                                    )}
                                </MapView>
                            ) : (
                                <View style={styles.loadingMap}>
                                    <ActivityIndicator size="large" />
                                    <Text>
                                        Locating destination...
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* SELECTED LOCATION */}

                        {nearbyLocation !== '' && (
                            <View style={styles.selectedLocationBox}>
                                <Text style={styles.selectedLocationTitle}>
                                    Selected nearby location
                                </Text>

                                <Text style={styles.selectedLocationText}>
                                    {nearbyLocation}
                                </Text>
                            </View>
                        )}

                    </View>
                )}

                {/* CONFIRM BUTTON */}

                <Pressable
                    style={styles.confirmButton}
                    onPress={handleConfirm}
                >
                    <Text style={styles.confirmButtonText}>
                        Confirm
                    </Text>
                </Pressable>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F9FC',
    },

    scrollView: {
        flex: 1,
    },

    scrollContent: {
        flexGrow: 1,
        padding: 20,
        paddingBottom: 60,
    },

    heading: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#172554',
        marginBottom: 10,
    },

    destination: {
        fontSize: 15,
        color: '#64748B',
        marginBottom: 25,
    },

    optionCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 12,
        padding: 20,
        marginBottom: 15,
    },

    selectedCard: {
        borderColor: '#2563EB',
        borderWidth: 2,
    },

    optionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#172554',
        marginBottom: 10,
    },

    description: {
        fontSize: 14,
        color: '#64748B',
        lineHeight: 22,
    },

    radiusLabel: {
        fontSize: 15,
        fontWeight: '600',
        marginTop: 18,
        color: '#334155',
    },

    radiusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 12,
        gap: 25,
    },

    radiusButton: {
        backgroundColor: '#2563EB',
        width: 40,
        height: 40,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },

    radiusButtonText: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: 'bold',
    },

    radiusValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#172554',
    },

    nearbyContainer: {
        marginTop: 5,
        marginBottom: 20,
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#172554',
        marginBottom: 12,
    },

    searchContainer: {
        width: '100%',
    },

    searchInput: {
        height: 50,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 8,
        paddingHorizontal: 12,
        fontSize: 14,
    },

    searchButton: {
        height: 50,
        backgroundColor: '#334155',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 12,
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 16,
    },

    mapInstruction: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 15,
        marginBottom: 10,
    },

    mapContainer: {
        height: 300,
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: '#E2E8F0',
    },

    map: {
        width: '100%',
        height: '100%',
    },

    loadingMap: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },

    selectedLocationBox: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 8,
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#CBD5E1',
    },

    selectedLocationTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#64748B',
        marginBottom: 8,
    },

    selectedLocationText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#172554',
        lineHeight: 22,
    },

    confirmButton: {
        backgroundColor: '#2563EB',
        padding: 18,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 20,
    },

    confirmButtonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: 'bold',
    },
});
