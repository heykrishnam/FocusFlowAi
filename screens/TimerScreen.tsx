import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  Button,
  TextInput,
  SegmentedButtons,
  ProgressBar,
} from 'react-native-paper';
import * as Haptics from 'expo-haptics';

type TimerMode = 'work' | 'break';

export default function TimerScreen() {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<TimerMode>('work');
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [customWorkDuration, setCustomWorkDuration] = useState('25');
  const [customBreakDuration, setCustomBreakDuration] = useState('5');
  
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const handleTimerComplete = async () => {
    setIsRunning(false);
    
    // Haptic feedback
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Show completion alert
    const message = mode === 'work' 
      ? `Work session complete! Time for a ${breakDuration}-minute break.`
      : 'Break complete! Ready to get back to work?';
    
    Alert.alert(
      mode === 'work' ? 'Work Session Complete!' : 'Break Complete!',
      message,
      [
        {
          text: 'Start Break',
          onPress: () => switchMode('break'),
          style: 'default',
        },
        {
          text: 'Continue Working',
          onPress: () => switchMode('work'),
          style: 'default',
        },
        {
          text: 'Reset',
          onPress: resetTimer,
          style: 'cancel',
        },
      ]
    );
  };

  const switchMode = (newMode: TimerMode) => {
    setMode(newMode);
    const duration = newMode === 'work' ? workDuration : breakDuration;
    setTimeLeft(duration * 60);
  };

  const startTimer = () => {
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    const duration = mode === 'work' ? workDuration : breakDuration;
    setTimeLeft(duration * 60);
  };

  const updateDurations = () => {
    const newWorkDuration = parseInt(customWorkDuration) || 25;
    const newBreakDuration = parseInt(customBreakDuration) || 5;
    
    if (newWorkDuration < 1 || newWorkDuration > 60) {
      Alert.alert('Invalid Input', 'Work duration must be between 1 and 60 minutes');
      return;
    }
    
    if (newBreakDuration < 1 || newBreakDuration > 30) {
      Alert.alert('Invalid Input', 'Break duration must be between 1 and 30 minutes');
      return;
    }
    
    setWorkDuration(newWorkDuration);
    setBreakDuration(newBreakDuration);
    
    // Update current timer if it's not running
    if (!isRunning) {
      const currentDuration = mode === 'work' ? newWorkDuration : newBreakDuration;
      setTimeLeft(currentDuration * 60);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    const totalDuration = mode === 'work' ? workDuration : breakDuration;
    return (totalDuration * 60 - timeLeft) / (totalDuration * 60);
  };

  const getModeColor = () => {
    return mode === 'work' ? '#FF5722' : '#4CAF50';
  };

  const getModeIcon = () => {
    return mode === 'work' ? 'briefcase' : 'coffee';
  };

  return (
    <View style={styles.container}>
      <Card style={styles.timerCard}>
        <Card.Content style={styles.timerContent}>
          <View style={styles.modeIndicator}>
            <Text style={[styles.modeText, { color: getModeColor() }]}>
              {mode === 'work' ? 'Work Session' : 'Break Time'}
            </Text>
          </View>
          
          <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
          
          <ProgressBar
            progress={getProgress()}
            color={getModeColor()}
            style={styles.progressBar}
          />
          
          <View style={styles.buttonContainer}>
            {!isRunning ? (
              <Button
                mode="contained"
                onPress={startTimer}
                style={[styles.timerButton, { backgroundColor: getModeColor() }]}
                icon="play"
              >
                Start
              </Button>
            ) : (
              <Button
                mode="contained"
                onPress={pauseTimer}
                style={[styles.timerButton, { backgroundColor: '#FF9800' }]}
                icon="pause"
              >
                Pause
              </Button>
            )}
            
            <Button
              mode="outlined"
              onPress={resetTimer}
              style={styles.timerButton}
              icon="refresh"
            >
              Reset
            </Button>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.settingsCard}>
        <Card.Content>
          <Title style={styles.settingsTitle}>Timer Settings</Title>
          
          <View style={styles.durationContainer}>
            <Text style={styles.durationLabel}>Work Duration (minutes)</Text>
            <TextInput
              value={customWorkDuration}
              onChangeText={setCustomWorkDuration}
              keyboardType="numeric"
              style={styles.durationInput}
              mode="outlined"
            />
          </View>
          
          <View style={styles.durationContainer}>
            <Text style={styles.durationLabel}>Break Duration (minutes)</Text>
            <TextInput
              value={customBreakDuration}
              onChangeText={setCustomBreakDuration}
              keyboardType="numeric"
              style={styles.durationInput}
              mode="outlined"
            />
          </View>
          
          <Button
            mode="outlined"
            onPress={updateDurations}
            style={styles.updateButton}
            icon="update"
          >
            Update Durations
          </Button>
        </Card.Content>
      </Card>

      <Card style={styles.infoCard}>
        <Card.Content>
          <Title style={styles.infoTitle}>Focus Timer Tips</Title>
          <Text style={styles.infoText}>
            • Work for {workDuration} minutes, then take a {breakDuration}-minute break
          </Text>
          <Text style={styles.infoText}>
            • After 4 work sessions, take a longer 15-30 minute break
          </Text>
          <Text style={styles.infoText}>
            • Stay focused during work sessions - avoid distractions
          </Text>
          <Text style={styles.infoText}>
            • Use break time to rest your eyes and stretch
          </Text>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  timerCard: {
    marginBottom: 16,
    elevation: 4,
  },
  timerContent: {
    alignItems: 'center',
    padding: 32,
  },
  modeIndicator: {
    marginBottom: 16,
  },
  modeText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  timerText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 24,
    fontFamily: 'monospace',
  },
  progressBar: {
    width: '100%',
    height: 8,
    marginBottom: 32,
    borderRadius: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  timerButton: {
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  settingsCard: {
    marginBottom: 16,
    elevation: 2,
  },
  settingsTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  durationContainer: {
    marginBottom: 16,
  },
  durationLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  durationInput: {
    backgroundColor: '#fff',
  },
  updateButton: {
    marginTop: 8,
  },
  infoCard: {
    elevation: 2,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
});
