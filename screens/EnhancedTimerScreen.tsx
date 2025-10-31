rimport * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  Button,
  Card,
  Chip,
  IconButton,
  List,
  ProgressBar,
  SegmentedButtons,
  Surface,
  Text,
  TextInput
} from 'react-native-paper';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from 'react-native-reanimated';
import { AnimatedCard } from '../components/ui/AnimatedCard';
import { GradientButton } from '../components/ui/GradientButton';
import { useTheme } from '../providers/ThemeProvider';

const { width } = Dimensions.get('window');

type TimerMode = 'work' | 'break' | 'long-break';
type TimerState = 'idle' | 'running' | 'paused' | 'completed';

interface TimerSession {
  id: string;
  mode: TimerMode;
  duration: number;
  completedAt: Date;
}

export default function EnhancedTimerScreen() {
  const { colors, typography } = useTheme();
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [mode, setMode] = useState<TimerMode>('work');
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [longBreakDuration, setLongBreakDuration] = useState(15);
  const [customWorkDuration, setCustomWorkDuration] = useState('25');
  const [customBreakDuration, setCustomBreakDuration] = useState('5');
  const [customLongBreakDuration, setCustomLongBreakDuration] = useState('15');
  const [sessions, setSessions] = useState<TimerSession[]>([]);
  const [currentSession, setCurrentSession] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const progressValue = useSharedValue(0);

  const getModeConfig = (mode: TimerMode) => {
    switch (mode) {
      case 'work':
        return {
          duration: workDuration,
          color: colors.timerWork,
          label: 'Work Session',
          icon: 'briefcase',
        };
      case 'break':
        return {
          duration: breakDuration,
          color: colors.timerBreak,
          label: 'Short Break',
          icon: 'coffee',
        };
      case 'long-break':
        return {
          duration: longBreakDuration,
          color: colors.timerBreak,
          label: 'Long Break',
          icon: 'bed',
        };
    }
  };

  const config = getModeConfig(mode);

  useEffect(() => {
    // Update progress shared value whenever timeLeft or duration changes
    const total = config.duration * 60;
    progressValue.value = (total - timeLeft) / total;
  }, [timeLeft, config.duration, progressValue]);

  useEffect(() => {
    if (timerState === 'running') {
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
  }, [timerState]);

  const handleTimerComplete = async () => {
    setTimerState('completed');
    
    // Haptic feedback
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Add to sessions
    const newSession: TimerSession = {
      id: Date.now().toString(),
      mode,
      duration: config.duration,
      completedAt: new Date(),
    };
    setSessions(prev => [...prev, newSession]);
    
    // Animation
    scale.value = withSpring(1.1, { damping: 10, stiffness: 100 });
    rotation.value = withSpring(360, { damping: 15, stiffness: 150 });
    
    setTimeout(() => {
      scale.value = withSpring(1);
      rotation.value = withSpring(0);
    }, 1000);
    
    // Show completion alert
    const message = mode === 'work' 
      ? `Great work! You've completed a ${workDuration}-minute work session. Time for a break!`
      : mode === 'break'
      ? 'Break complete! Ready to get back to work?'
      : 'Long break complete! You\'re refreshed and ready to focus.';
    
    Alert.alert(
      `${config.label} Complete!`,
      message,
      [
        {
          text: mode === 'work' ? 'Start Break' : 'Continue Working',
          onPress: () => switchMode(mode === 'work' ? 'break' : 'work'),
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
    const newConfig = getModeConfig(newMode);
    setTimeLeft(newConfig.duration * 60);
    setTimerState('idle');
  };

  const startTimer = () => {
    setTimerState('running');
    scale.value = withSpring(1.05, { damping: 15, stiffness: 150 });
  };

  const pauseTimer = () => {
    setTimerState('paused');
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const resetTimer = () => {
    setTimerState('idle');
    setTimeLeft(config.duration * 60);
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const updateDurations = () => {
    const newWorkDuration = parseInt(customWorkDuration) || 25;
    const newBreakDuration = parseInt(customBreakDuration) || 5;
    const newLongBreakDuration = parseInt(customLongBreakDuration) || 15;
    
    if (newWorkDuration < 1 || newWorkDuration > 60) {
      Alert.alert('Invalid Input', 'Work duration must be between 1 and 60 minutes');
      return;
    }
    
    if (newBreakDuration < 1 || newBreakDuration > 30) {
      Alert.alert('Invalid Input', 'Break duration must be between 1 and 30 minutes');
      return;
    }
    
    if (newLongBreakDuration < 1 || newLongBreakDuration > 60) {
      Alert.alert('Invalid Input', 'Long break duration must be between 1 and 60 minutes');
      return;
    }
    
    setWorkDuration(newWorkDuration);
    setBreakDuration(newBreakDuration);
    setLongBreakDuration(newLongBreakDuration);
    
    // Update current timer if it's not running
    if (timerState !== 'running') {
      const currentConfig = getModeConfig(mode);
      const newDuration = mode === 'work' ? newWorkDuration : 
                         mode === 'break' ? newBreakDuration : newLongBreakDuration;
      setTimeLeft(newDuration * 60);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    return (config.duration * 60 - timeLeft) / (config.duration * 60);
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { rotate: `${rotation.value}deg` },
      ],
    };
  });

  const progressAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scaleX: interpolate(progressValue.value, [0, 1], [0, 1], Extrapolation.CLAMP) }],
    };
  });

  const completedSessions = sessions.filter(s => s.mode === 'work').length;
  const todaySessions = sessions.filter(s => {
    const today = new Date();
    const sessionDate = new Date(s.completedAt);
    return sessionDate.toDateString() === today.toDateString();
  }).length;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header with Stats */}
      <Surface style={[styles.header, { backgroundColor: colors.surface }]}>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, typography.headlineMedium]}>
              {completedSessions}
            </Text>
            <Text style={[styles.statLabel, typography.bodySmall]}>
              Total Sessions
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, typography.headlineMedium]}>
              {todaySessions}
            </Text>
            <Text style={[styles.statLabel, typography.bodySmall]}>
              Today
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, typography.headlineMedium]}>
              {Math.floor(completedSessions / 4)}
            </Text>
            <Text style={[styles.statLabel, typography.bodySmall]}>
              Cycles
            </Text>
          </View>
        </View>
      </Surface>

      {/* Main Timer Card */}
      <AnimatedCard style={[styles.timerCard, animatedStyle]}>
        <Card.Content style={styles.timerContent}>
          <View style={styles.modeIndicator}>
            <Chip
              style={[styles.modeChip, { backgroundColor: config.color }]}
              textStyle={styles.modeText}
              icon={config.icon}
            >
              {config.label}
            </Chip>
          </View>
          
          <Animated.View style={styles.timerDisplay}>
            <Text style={[styles.timerText, typography.displayLarge]}>
              {formatTime(timeLeft)}
            </Text>
          </Animated.View>
          
          <Animated.View style={[styles.progressContainer, progressAnimatedStyle]}>
            <ProgressBar
              progress={getProgress()}
              color={config.color}
              style={styles.progressBar}
            />
          </Animated.View>
          
          <View style={styles.buttonContainer}>
            {timerState === 'idle' || timerState === 'paused' ? (
              <GradientButton
                title={timerState === 'paused' ? 'Resume' : 'Start'}
                onPress={startTimer}
                gradient={[config.color, config.color]}
                style={styles.timerButton}
                fullWidth
              />
            ) : (
              <GradientButton
                title="Pause"
                onPress={pauseTimer}
                gradient={[colors.timerPause, colors.timerPause]}
                style={styles.timerButton}
                fullWidth
              />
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
      </AnimatedCard>

      {/* Mode Selector */}
      <AnimatedCard style={styles.modeCard}>
        <Card.Content>
          <Text style={[styles.sectionTitle, typography.titleLarge]}>Timer Mode</Text>
          <SegmentedButtons
            value={mode}
            onValueChange={(value) => switchMode(value as TimerMode)}
            buttons={[
              { value: 'work', label: 'Work', icon: 'briefcase' },
              { value: 'break', label: 'Break', icon: 'coffee' },
              { value: 'long-break', label: 'Long Break', icon: 'bed' },
            ]}
            style={styles.modeButtons}
          />
        </Card.Content>
      </AnimatedCard>

      {/* Settings */}
      <AnimatedCard style={styles.settingsCard}>
        <Card.Content>
          <View style={styles.settingsHeader}>
            <Text style={[styles.sectionTitle, typography.titleLarge]}>Settings</Text>
            <IconButton
              icon={showSettings ? 'chevron-up' : 'chevron-down'}
              onPress={() => setShowSettings(!showSettings)}
            />
          </View>
          
          {showSettings && (
            <View style={styles.settingsContent}>
              <View style={styles.durationContainer}>
                <Text style={[styles.durationLabel, typography.labelLarge]}>
                  Work Duration (minutes)
                </Text>
                <TextInput
                  value={customWorkDuration}
                  onChangeText={setCustomWorkDuration}
                  keyboardType="numeric"
                  style={styles.durationInput}
                  mode="outlined"
                />
              </View>
              
              <View style={styles.durationContainer}>
                <Text style={[styles.durationLabel, typography.labelLarge]}>
                  Break Duration (minutes)
                </Text>
                <TextInput
                  value={customBreakDuration}
                  onChangeText={setCustomBreakDuration}
                  keyboardType="numeric"
                  style={styles.durationInput}
                  mode="outlined"
                />
              </View>
              
              <View style={styles.durationContainer}>
                <Text style={[styles.durationLabel, typography.labelLarge]}>
                  Long Break Duration (minutes)
                </Text>
                <TextInput
                  value={customLongBreakDuration}
                  onChangeText={setCustomLongBreakDuration}
                  keyboardType="numeric"
                  style={styles.durationInput}
                  mode="outlined"
                />
              </View>
              
              <GradientButton
                title="Update Settings"
                onPress={updateDurations}
                style={styles.updateButton}
                icon="update"
              />
            </View>
          )}
        </Card.Content>
      </AnimatedCard>

      {/* Recent Sessions */}
      {sessions.length > 0 && (
        <AnimatedCard style={styles.sessionsCard}>
          <Card.Content>
            <Text style={[styles.sectionTitle, typography.titleLarge]}>Recent Sessions</Text>
            <List.Section>
              {sessions.slice(-5).reverse().map((session) => (
                <List.Item
                  key={session.id}
                  title={`${session.mode === 'work' ? 'Work' : session.mode === 'break' ? 'Break' : 'Long Break'} Session`}
                  description={`${session.duration} minutes • ${new Date(session.completedAt).toLocaleTimeString()}`}
                  left={(props) => (
                    <List.Icon
                      {...props}
                      icon={session.mode === 'work' ? 'briefcase' : 'coffee'}
                      color={session.mode === 'work' ? colors.timerWork : colors.timerBreak}
                    />
                  )}
                />
              ))}
            </List.Section>
          </Card.Content>
        </AnimatedCard>
      )}

      {/* Productivity Tips */}
      <AnimatedCard style={styles.tipsCard}>
        <Card.Content>
          <Text style={[styles.sectionTitle, typography.titleLarge]}>Focus Tips</Text>
          <Text style={[styles.tipText, typography.bodyMedium]}>
            • Work for {workDuration} minutes, then take a {breakDuration}-minute break
          </Text>
          <Text style={[styles.tipText, typography.bodyMedium]}>
            • After 4 work sessions, take a longer {longBreakDuration}-minute break
          </Text>
          <Text style={[styles.tipText, typography.bodyMedium]}>
            • Stay focused during work sessions - avoid distractions
          </Text>
          <Text style={[styles.tipText, typography.bodyMedium]}>
            • Use break time to rest your eyes and stretch
          </Text>
        </Card.Content>
      </AnimatedCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  contentContainer: {
    paddingBottom: 32,
    gap: 16,
  },
  header: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontWeight: '700',
    color: '#6366F1',
  },
  statLabel: {
    color: '#666',
    marginTop: 4,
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
  modeChip: {
    paddingHorizontal: 16,
  },
  modeText: {
    color: '#fff',
    fontWeight: '600',
  },
  timerDisplay: {
    marginBottom: 24,
  },
  timerText: {
    fontWeight: 'bold',
    color: '#333',
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  progressContainer: {
    width: '100%',
    marginBottom: 32,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  timerButton: {
    flex: 1,
  },
  modeCard: {
    marginBottom: 16,
    elevation: 2,
  },
  modeButtons: {
    marginTop: 8,
  },
  settingsCard: {
    marginBottom: 16,
    elevation: 2,
  },
  settingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  settingsContent: {
    marginTop: 16,
  },
  durationContainer: {
    marginBottom: 16,
  },
  durationLabel: {
    marginBottom: 8,
    color: '#333',
  },
  durationInput: {
    backgroundColor: '#fff',
  },
  updateButton: {
    marginTop: 8,
  },
  sessionsCard: {
    marginBottom: 16,
    elevation: 2,
  },
  tipsCard: {
    elevation: 2,
  },
  tipText: {
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
});
