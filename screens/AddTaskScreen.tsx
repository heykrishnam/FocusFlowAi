import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    View,
} from 'react-native';
import {
    Button,
    Card,
    SegmentedButtons,
    Text,
    TextInput,
    Title,
} from 'react-native-paper';
import { StorageService } from '../utils/storage';

export default function AddTaskScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('1');
  const [loading, setLoading] = useState(false);
  const [dueText, setDueText] = useState('');
  const [estimateMinutes, setEstimateMinutes] = useState('');
  const [project, setProject] = useState('');


  const handleSaveTask = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a task title');
      return;
    }

    setLoading(true);
    try {
      const newTask = await StorageService.addTask({
        title: title.trim(),
        description: description.trim(),
        priority: parseInt(priority),
        // Optional metadata to power AI
        dueText: dueText.trim() || undefined,
        estimateMinutes: estimateMinutes ? parseInt(estimateMinutes) : undefined,
        project: project.trim() || undefined,
      });
      
      Alert.alert('Success', 'Task added successfully!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.error('Error saving task:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      Alert.alert('Error', `Failed to save task: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const priorityOptions = [
    { value: '1', label: 'Low' },
    { value: '2', label: 'Medium' },
    { value: '3', label: 'High' },
    { value: '4', label: 'Urgent' },
  ];

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Add New Task</Title>
          
          <TextInput
            label="Task Title *"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
            mode="outlined"
            placeholder="Enter task title"
          />
          
          <TextInput
            label="Description"
            value={description}
            onChangeText={setDescription}
            style={styles.input}
            mode="outlined"
            multiline
            numberOfLines={3}
            placeholder="Enter task description (optional)"
          />

          <Text style={styles.metaLabel}>Due (optional)</Text>
          <TextInput
            value={dueText}
            onChangeText={setDueText}
            style={styles.input}
            mode="outlined"
            placeholder="e.g., tomorrow, Monday, 12/31, in 3 days"
          />

          <Text style={styles.metaLabel}>Estimate (minutes, optional)</Text>
          <TextInput
            value={estimateMinutes}
            onChangeText={setEstimateMinutes}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            placeholder="e.g., 30"
          />

          <Text style={styles.metaLabel}>Project (optional)</Text>
          <TextInput
            value={project}
            onChangeText={setProject}
            style={styles.input}
            mode="outlined"
            placeholder="e.g., Marketing, App v1, Personal"
          />
          
          <Text style={styles.priorityLabel}>Priority</Text>
          <SegmentedButtons
            value={priority}
            onValueChange={setPriority}
            buttons={priorityOptions}
            style={styles.segmentedButtons}
          />
          
          <View style={styles.buttonContainer}>
            <Button
              mode="contained"
              onPress={handleSaveTask}
              loading={loading}
              disabled={loading}
              style={styles.saveButton}
            >
              {loading ? 'Saving...' : 'Save Task'}
            </Button>
            
            <Button
              mode="outlined"
              onPress={() => router.back()}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 24,
    fontWeight: 'bold',
  },
  input: {
    marginBottom: 16,
  },
  metaLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  priorityLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  segmentedButtons: {
    marginBottom: 24,
  },
  buttonContainer: {
    gap: 12,
  },
  saveButton: {
    paddingVertical: 8,
  },
  cancelButton: {
    paddingVertical: 8,
  },
});
