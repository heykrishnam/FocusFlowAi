import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  Button,
  FAB,
  Chip,
  IconButton,
  Menu,
  Portal,
  Dialog,
  Paragraph,
} from 'react-native-paper';
import { router } from 'expo-router';
import { StorageService, Task } from '../utils/storage';
import { AIService } from '../utils/aiService';

export default function TaskListScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState<string | null>(null);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [aiInsights, setAiInsights] = useState<string[]>([]);

  const loadTasks = useCallback(async () => {
    try {
      const loadedTasks = await StorageService.loadTasks();
      setTasks(loadedTasks);
      
      // Generate AI insights
      if (loadedTasks.length > 0) {
        const analysis = AIService.analyzeTasks(loadedTasks);
        setAiInsights(analysis.insights.slice(0, 2)); // Show top 2 insights
      } else {
        setAiInsights([]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  }, [loadTasks]);

  const handleToggleComplete = async (taskId: string) => {
    try {
      await StorageService.toggleTaskCompletion(taskId);
      await loadTasks();
    } catch (error) {
      Alert.alert('Error', 'Failed to update task');
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    
    try {
      await StorageService.deleteTask(taskToDelete.id);
      await loadTasks();
      setDeleteDialogVisible(false);
      setTaskToDelete(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to delete task');
    }
  };

  const openDeleteDialog = (task: Task) => {
    setTaskToDelete(task);
    setDeleteDialogVisible(true);
    setMenuVisible(null);
  };

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 1: return '#4CAF50'; // Green for Low
      case 2: return '#FF9800'; // Orange for Medium
      case 3: return '#FF5722'; // Red for High
      case 4: return '#F44336'; // Dark Red for Urgent
      default: return '#9E9E9E';
    }
  };

  const getPriorityLabel = (priority: number) => {
    switch (priority) {
      case 1: return 'Low';
      case 2: return 'Medium';
      case 3: return 'High';
      case 4: return 'Urgent';
      default: return 'Unknown';
    }
  };

  const renderTask = ({ item }: { item: Task }) => (
    <Card style={[styles.taskCard, item.completed && styles.completedTask]}>
      <Card.Content>
        <View style={styles.taskHeader}>
          <View style={styles.taskTitleContainer}>
            <Title style={[styles.taskTitle, item.completed && styles.completedText]}>
              {item.title}
            </Title>
            <Chip
              style={[styles.priorityChip, { backgroundColor: getPriorityColor(item.priority) }]}
              textStyle={styles.priorityText}
            >
              {getPriorityLabel(item.priority)}
            </Chip>
          </View>
          <Menu
            visible={menuVisible === item.id}
            onDismiss={() => setMenuVisible(null)}
            anchor={
              <IconButton
                icon="dots-vertical"
                onPress={() => setMenuVisible(item.id)}
              />
            }
          >
            <Menu.Item
              onPress={() => handleToggleComplete(item.id)}
              title={item.completed ? 'Mark Incomplete' : 'Mark Complete'}
              leadingIcon={item.completed ? 'check-circle-outline' : 'check-circle'}
            />
            <Menu.Item
              onPress={() => openDeleteDialog(item)}
              title="Delete"
              leadingIcon="delete"
            />
          </Menu>
        </View>
        
        {item.description && (
          <Text style={[styles.taskDescription, item.completed && styles.completedText]}>
            {item.description}
          </Text>
        )}
        
        <Text style={styles.taskDate}>
          Created: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </Card.Content>
    </Card>
  );

  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.headerTitle}>Tasks</Title>
        <Text style={styles.taskCount}>
          {completedTasks}/{totalTasks} completed
        </Text>
      </View>

      {/* AI Insights */}
      {aiInsights.length > 0 && (
        <Card style={styles.aiInsightsCard}>
          <Card.Content>
            <View style={styles.aiHeader}>
              <Text style={styles.aiTitle}>🤖 AI Insights</Text>
            </View>
            {aiInsights.map((insight, index) => (
              <Text key={index} style={styles.aiInsightText}>• {insight}</Text>
            ))}
            <Button
              mode="text"
              onPress={() => router.push('/(tabs)/ai-insights')}
              style={styles.viewMoreButton}
              compact
            >
              View More Insights →
            </Button>
          </Card.Content>
        </Card>
      )}

      {tasks.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content style={styles.emptyContent}>
            <Text style={styles.emptyText}>No tasks yet!</Text>
            <Text style={styles.emptySubtext}>Tap the + button below to add your first task</Text>
          </Card.Content>
        </Card>
      ) : (
        <FlatList
          data={tasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContainer}
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push('/add-task')}
      />

      <Portal>
        <Dialog visible={deleteDialogVisible} onDismiss={() => setDeleteDialogVisible(false)}>
          <Dialog.Title>Delete Task</Dialog.Title>
          <Dialog.Content>
            <Paragraph>
              Are you sure you want to delete "{taskToDelete?.title}"? This action cannot be undone.
            </Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleDeleteTask} mode="contained" buttonColor="#F44336">
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  taskCount: {
    fontSize: 16,
    color: '#666',
  },
  listContainer: {
    padding: 16,
  },
  taskCard: {
    marginBottom: 12,
    elevation: 2,
  },
  completedTask: {
    opacity: 0.7,
    backgroundColor: '#f0f0f0',
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskTitleContainer: {
    flex: 1,
    marginRight: 8,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  priorityChip: {
    alignSelf: 'flex-start',
  },
  priorityText: {
    color: '#fff',
    fontWeight: '600',
  },
  taskDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  taskDate: {
    fontSize: 12,
    color: '#999',
  },
  emptyCard: {
    margin: 16,
    elevation: 2,
  },
  emptyContent: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2196F3',
  },
  aiInsightsCard: {
    margin: 16,
    marginTop: 0,
    marginBottom: 8,
    elevation: 2,
    backgroundColor: '#E3F2FD',
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
  },
  aiInsightText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
    lineHeight: 20,
  },
  viewMoreButton: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
});
