
import { useState } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AlarmOptionsScreen() {
    const { destination } = useLocalSearchParams<{
        destination: string;
    }>();

    const [selectedOption, setSelectedOption] = useState('distance');
    const [radius, setRadius] = useState(2);

    function handleConfirm() {
        alert(
            `Destination: ${destination}\nAlarm option: ${selectedOption}\nDistance: ${radius} km`
        );
    }

    return (
        <SafeAreaView style={styles.container}>

            <Text style={styles.heading}>
                Set Your Alarm
            </Text>

            <Text style={styles.subtitle}>
                Destination: {destination}
            </Text>

            <Text style={styles.question}>
                How would you like to set your alarm?
            </Text>

            {/* Distance-based alarm */}
            <Pressable
                style={[
                    styles.optionBox,
                    selectedOption === 'distance' && styles.selectedBox,
                ]}
                onPress={() => setSelectedOption('distance')}
            >
                <Text style={styles.optionTitle}>
                    Distance-based alarm
                </Text>

                <Text style={styles.optionDescription}>
                    Get an alert when you are a certain distance away
                    from your destination.
                </Text>

                {selectedOption === 'distance' && (
                    <View style={styles.radiusContainer}>

                        <Text style={styles.radiusText}>
                            Select distance: {radius} km
                        </Text>

                        <View style={styles.controls}>

                            <Pressable
                                style={styles.smallButton}
                                onPress={() => setRadius(Math.max(1, radius - 1))}
                            >
                                <Text style={styles.buttonText}>-</Text>
                            </Pressable>

                            <Pressable
                                style={styles.smallButton}
                                onPress={() => setRadius(Math.min(20, radius + 1))}
                            >
                                <Text style={styles.buttonText}>+</Text>
                            </Pressable>

                        </View>
                    </View>
                )}
            </Pressable>

            {/* Nearby-location alarm */}
            <Pressable
                style={[
                    styles.optionBox,
                    selectedOption === 'nearby' && styles.selectedBox,
                ]}
                onPress={() => setSelectedOption('nearby')}
            >
                <Text style={styles.optionTitle}>
                    Choose a nearby location
                </Text>

                <Text style={styles.optionDescription}>
                    Select a specific place near your destination
                    where you want the alarm to ring.
                </Text>

                {selectedOption === 'nearby' && (
                    <Text style={styles.placeholder}>
                        Nearby location selection will be added later.
                    </Text>
                )}
            </Pressable>

            {/* Confirm button */}
            <Pressable
                style={styles.confirmButton}
                onPress={handleConfirm}
            >
                <Text style={styles.buttonText}>
                    Confirm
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

    heading: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#1E293B',
    },

    subtitle: {
        fontSize: 16,
        color: '#64748B',
        marginTop: 10,
    },

    question: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 35,
        marginBottom: 20,
        color: '#1E293B',
    },

    optionBox: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 12,
        padding: 18,
        marginBottom: 18,
    },

    selectedBox: {
        borderColor: '#2563EB',
        borderWidth: 2,
    },

    optionTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#1E293B',
    },

    optionDescription: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 8,
        lineHeight: 21,
    },

    radiusContainer: {
        marginTop: 20,
    },

    radiusText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2563EB',
    },

    controls: {
        flexDirection: 'row',
        marginTop: 12,
        gap: 15,
    },

    smallButton: {
        backgroundColor: '#2563EB',
        width: 45,
        height: 40,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },

    placeholder: {
        color: '#2563EB',
        marginTop: 15,
        fontSize: 13,
    },

    confirmButton: {
        backgroundColor: '#2563EB',
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 15,
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },

});
