import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Alert,
  RefreshControl,
  Dimensions,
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
  Searchbar,
  SegmentedButtons,
  Surface,
  ProgressBar,
  Badge,
} from 'react-native-paper';
import { router } from 'expo-router';
import { logout } from '../utils/auth';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { StorageService, Task } from '../utils/storage';
import { AIService } from '../utils/aiService';
import { useTheme } from '../providers/ThemeProvider';
import { AnimatedCard } from '../components/ui/AnimatedCard';
import { GradientButton } from '../components/ui/GradientButton';

const { width } = Dimensions.get('window');

type SortOption = 'priority' | 'date' | 'title' | 'completion';
type FilterOption = 'all' | 'completed' | 'pending' | 'high-priority';

export default function EnhancedTaskListScreen() {
  const { colors, typography } = useTheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('priority');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  const [menuVisible, setMenuVisible] = useState<string | null>(null);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [aiInsights, setAiInsights] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      const loadedTasks = await StorageService.loadTasks();
      setTasks(loadedTasks);
      
      // Generate AI insights
      if (loadedTasks.length > 0) {
        const analysis = AIService.analyzeTasks(loadedTasks);
        setAiInsights(analysis.insights.slice(0, 2));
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

  useEffect(() => {
    let filtered = tasks;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply category filter
    switch (filterBy) {
      case 'completed':
        filtered = filtered.filter(task => task.completed);
        break;
      case 'pending':
        filtered = filtered.filter(task => !task.completed);
        break;
      case 'high-priority':
        filtered = filtered.filter(task => task.priority >= 3);
        break;
    }

    // Apply sorting
    switch (sortBy) {
      case 'priority':
        filtered.sort((a, b) => b.priority - a.priority);
        break;
      case 'date':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'title':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'completion':
        filtered.sort((a, b) => Number(a.completed) - Number(b.completed));
        break;
    }

    setFilteredTasks(filtered);
  }, [tasks, searchQuery, sortBy, filterBy]);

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

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 1: return colors.priorityLow;
      case 2: return colors.priorityMedium;
      case 3: return colors.priorityHigh;
      case 4: return colors.priorityUrgent;
      default: return colors.outline;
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

  const renderTask = ({ item, index }: { item: Task; index: number }) => (
    <AnimatedCard
      delay={index * 100}
      style={styles.taskCard}
      onPress={() => setMenuVisible(item.id)}
    >
      <Card.Content style={styles.taskContent}>
        <View style={styles.taskHeader}>
          <View style={styles.taskTitleContainer}>
            <Title
              style={[
                styles.taskTitle,
                typography.titleLarge,
                item.completed && styles.completedText,
              ]}
            >
              {item.title}
            </Title>
            <View style={styles.taskMeta}>
              <Chip
                style={[styles.priorityChip, { backgroundColor: getPriorityColor(item.priority) }]}
                textStyle={styles.priorityText}
                compact
              >
                {getPriorityLabel(item.priority)}
              </Chip>
              {item.completed && (
                <Badge style={styles.completedBadge}>✓</Badge>
              )}
            </View>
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
              onPress={() => {
                setTaskToDelete(item);
                setDeleteDialogVisible(true);
                setMenuVisible(null);
              }}
              title="Delete"
              leadingIcon="delete"
            />
          </Menu>
        </View>
        
        {item.description && (
          <Text
            style={[
              styles.taskDescription,
              typography.bodyMedium,
              item.completed && styles.completedText,
            ]}
          >
            {item.description}
          </Text>
        )}
        
        <View style={styles.taskFooter}>
          <Text style={[styles.taskDate, typography.bodySmall]}>
            {new Date(item.createdAt).toLocaleDateString()}
          </Text>
          {item.completed && (
            <Text style={[styles.completedDate, typography.bodySmall]}>
              Completed
            </Text>
          )}
        </View>
      </Card.Content>
    </AnimatedCard>
  );

  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header with Stats */}
      <Surface style={[styles.header, { backgroundColor: colors.surface }]}>
        <View style={styles.headerContent}>
          <View>
            <Title style={[styles.headerTitle, typography.headlineLarge]}>
              Tasks
            </Title>
            <Text style={[styles.taskCount, typography.bodyMedium]}>
              {completedTasks}/{totalTasks} completed
            </Text>
          </View>
          <View style={styles.headerActions}>
            <IconButton
              icon={showFilters ? 'filter-variant' : 'filter-outline'}
              onPress={() => setShowFilters(!showFilters)}
            />
            <IconButton
              icon="chart-line"
              onPress={() => router.push('/(tabs)/ai-insights')}
            />
          <IconButton
            icon="logout"
            onPress={async () => {
              Alert.alert('Logout', 'Are you sure you want to logout?', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Logout',
                  style: 'destructive',
                  onPress: async () => {
                    await logout();
                    Alert.alert('Success', 'You have been logged out');
                    router.replace('/(auth)/login');
                  },
                },
              ]);
            }}
          />
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <ProgressBar
            progress={completionRate / 100}
            color={colors.success}
            style={styles.progressBar}
          />
          <Text style={[styles.progressText, typography.bodySmall]}>
            {completionRate.toFixed(1)}% Complete
          </Text>
        </View>
      </Surface>

      {/* Search and Filters */}
      {showFilters && (
        <AnimatedCard style={styles.filtersCard}>
          <Card.Content>
            <Searchbar
              placeholder="Search tasks..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchbar}
            />
            
            <View style={styles.filterRow}>
              <Text style={[styles.filterLabel, typography.labelLarge]}>Sort by:</Text>
              <SegmentedButtons
                value={sortBy}
                onValueChange={(value) => setSortBy(value as SortOption)}
                buttons={[
                  { value: 'priority', label: 'Priority' },
                  { value: 'date', label: 'Date' },
                  { value: 'title', label: 'Title' },
                ]}
                style={styles.segmentedButtons}
              />
            </View>

            <View style={styles.filterRow}>
              <Text style={[styles.filterLabel, typography.labelLarge]}>Filter:</Text>
              <SegmentedButtons
                value={filterBy}
                onValueChange={(value) => setFilterBy(value as FilterOption)}
                buttons={[
                  { value: 'all', label: 'All' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'completed', label: 'Done' },
                  { value: 'high-priority', label: 'High' },
                ]}
                style={styles.segmentedButtons}
              />
            </View>
          </Card.Content>
        </AnimatedCard>
      )}

      {/* AI Insights */}
      {aiInsights.length > 0 && (
        <AnimatedCard style={[styles.aiInsightsCard, { backgroundColor: colors.aiBackground }]}>
          <Card.Content>
            <View style={styles.aiHeader}>
              <Text style={[styles.aiTitle, typography.titleMedium]}>🤖 AI Insights</Text>
            </View>
            {aiInsights.map((insight, index) => (
              <Text key={index} style={[styles.aiInsightText, typography.bodyMedium]}>
                • {insight}
              </Text>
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
        </AnimatedCard>
      )}

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <AnimatedCard style={styles.emptyCard}>
          <Card.Content style={styles.emptyContent}>
            <Text style={[styles.emptyText, typography.headlineMedium]}>
              {searchQuery ? 'No tasks found' : 'No tasks yet!'}
            </Text>
            <Text style={[styles.emptySubtext, typography.bodyMedium]}>
              {searchQuery 
                ? 'Try adjusting your search or filters'
                : 'Tap the + button below to add your first task'
              }
            </Text>
            {!searchQuery && (
              <GradientButton
                title="Add Task"
                onPress={() => router.push('/add-task')}
                style={styles.addFirstTaskButton}
                fullWidth
              />
            )}
          </Card.Content>
        </AnimatedCard>
      ) : (
        <FlatList
          data={filteredTasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Floating Action Button */}
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/add-task')}
        label="Add Task"
      />

      {/* Delete Confirmation Dialog */}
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
            <Button onPress={handleDeleteTask} mode="contained" buttonColor={colors.error}>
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
  },
  header: {
    padding: 16,
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontWeight: '700',
  },
  taskCount: {
    color: '#666',
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginBottom: 4,
  },
  progressText: {
    textAlign: 'center',
    color: '#666',
  },
  filtersCard: {
    margin: 16,
    marginTop: 0,
    marginBottom: 8,
  },
  searchbar: {
    marginBottom: 16,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  filterLabel: {
    marginRight: 12,
    minWidth: 60,
  },
  segmentedButtons: {
    flex: 1,
  },
  aiInsightsCard: {
    margin: 16,
    marginTop: 0,
    marginBottom: 8,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  aiTitle: {
    fontWeight: '600',
    color: '#8B5CF6',
  },
  aiInsightText: {
    color: '#333',
    marginBottom: 4,
    lineHeight: 20,
  },
  viewMoreButton: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  listContainer: {
    padding: 16,
    paddingTop: 8,
  },
  taskCard: {
    marginBottom: 12,
    elevation: 2,
  },
  taskContent: {
    padding: 16,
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
    marginBottom: 8,
    lineHeight: 24,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priorityChip: {
    alignSelf: 'flex-start',
  },
  priorityText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  completedBadge: {
    backgroundColor: '#10B981',
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  taskDescription: {
    marginBottom: 12,
    lineHeight: 20,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskDate: {
    color: '#666',
  },
  completedDate: {
    color: '#10B981',
    fontWeight: '500',
  },
  emptyCard: {
    margin: 16,
    elevation: 2,
  },
  emptyContent: {
    alignItems: 'center',
    padding: 32,
    gap: 8,
  },
  emptyText: {
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    textAlign: 'center',
    marginBottom: 24,
    color: '#666',
  },
  addFirstTaskButton: {
    paddingHorizontal: 24,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
