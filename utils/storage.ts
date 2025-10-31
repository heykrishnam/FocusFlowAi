import AsyncStorage from '@react-native-async-storage/async-storage';
import { CURRENT_USER_KEY } from './auth';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: number; // 1-4
  completed: boolean;
  createdAt: string;
  dueText?: string; // optional natural language due, e.g., "tomorrow", "12/31"
  estimateMinutes?: number; // optional effort estimate
  project?: string; // optional project/group name
}

const DEFAULT_TASKS_KEY = '@focusflow_tasks_guest';

async function getTasksKey(): Promise<string> {
  try {
    const currentUserJson = await AsyncStorage.getItem(CURRENT_USER_KEY);
    if (!currentUserJson) return DEFAULT_TASKS_KEY;
    const user = JSON.parse(currentUserJson);
    return `@focusflow_tasks_${user.id}`;
  } catch {
    return DEFAULT_TASKS_KEY;
  }
}

export const StorageService = {
  // Save tasks to AsyncStorage
  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      const jsonValue = JSON.stringify(tasks);
      const key = await getTasksKey();
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error('Error saving tasks:', error);
      throw error;
    }
  },

  // Load tasks from AsyncStorage
  async loadTasks(): Promise<Task[]> {
    try {
      const key = await getTasksKey();
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
      console.error('Error loading tasks:', error);
      return [];
    }
  },

  // Add a new task
  async addTask(task: Omit<Task, 'id' | 'createdAt' | 'completed'>): Promise<Task> {
    try {
      const tasks = await this.loadTasks();
      const newTask: Task = {
        ...task,
        id: Date.now().toString(),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      tasks.push(newTask);
      await this.saveTasks(tasks);
      return newTask;
    } catch (error) {
      console.error('Error adding task:', error);
      throw error;
    }
  },

  // Update a task
  async updateTask(taskId: string, updates: Partial<Task>): Promise<void> {
    try {
      const tasks = await this.loadTasks();
      const taskIndex = tasks.findIndex(task => task.id === taskId);
      if (taskIndex !== -1) {
        tasks[taskIndex] = { ...tasks[taskIndex], ...updates };
        await this.saveTasks(tasks);
      }
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  },

  // Delete a task
  async deleteTask(taskId: string): Promise<void> {
    try {
      const tasks = await this.loadTasks();
      const filteredTasks = tasks.filter(task => task.id !== taskId);
      await this.saveTasks(filteredTasks);
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  },

  // Toggle task completion
  async toggleTaskCompletion(taskId: string): Promise<void> {
    try {
      const tasks = await this.loadTasks();
      const taskIndex = tasks.findIndex(task => task.id === taskId);
      if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        await this.saveTasks(tasks);
      }
    } catch (error) {
      console.error('Error toggling task completion:', error);
      throw error;
    }
  },
};
