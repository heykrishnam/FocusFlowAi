import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    RefreshControl,
    ScrollView,
    StyleSheet,
    View,
} from 'react-native';
import {
    Button,
    Card,
    Chip,
    Divider,
    ProgressBar,
    Surface,
    Text,
    Title,
} from 'react-native-paper';
import { AIService, PlanBlock, QuickPlan, TaskAnalysis, TaskSuggestion } from '../utils/aiService';
import { fetchCloudInsights } from '../utils/cloudAI';
import { StorageService, Task } from '../utils/storage';

export default function AIInsightsScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [analysis, setAnalysis] = useState<TaskAnalysis | null>(null);
  const [suggestions, setSuggestions] = useState<TaskSuggestion[]>([]);
  const [plan, setPlan] = useState<QuickPlan | null>(null);
  const [dayPlan, setDayPlan] = useState<PlanBlock[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);

  const loadData = async () => {
    try {
      const loadedTasks = await StorageService.loadTasks();
      setTasks(loadedTasks);
      
      const taskAnalysis = AIService.analyzeTasks(loadedTasks);
      setAnalysis(taskAnalysis);
      setDayPlan(taskAnalysis.planForDay);
      
      const taskSuggestions = AIService.generateTaskSuggestions(loadedTasks);
      setSuggestions(taskSuggestions);

      const quickPlan = AIService.buildQuickPlan(loadedTasks);
      setPlan(quickPlan);
      // Subtasks are computed on-demand in UI
    } catch (error) {
      console.error('Error loading AI insights:', error);
      Alert.alert('Error', 'Failed to load AI insights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const refineWithCloud = async () => {
    setCloudLoading(true);
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const res = await fetchCloudInsights(tasks, controller.signal);
      clearTimeout(timer);
      if (!res) {
        Alert.alert('Cloud AI', 'Could not fetch cloud insights. Showing local insights.');
        return;
      }
      // Merge cloud data where available
      if (analysis) {
        setAnalysis({
          ...analysis,
          insights: res.insights ?? analysis.insights,
          productivityScore: res.productivityScore ?? analysis.productivityScore,
          nextUp: (res.nextUp ?? []).map(t => ({ id: t.id, title: t.title, score: t.score, reason: t.reason })),
        });
      }
      setSuggestions(
        (res.suggestions ?? []).map(s => ({
          id: s.id,
          title: s.title,
          description: s.description,
          priority: s.priority,
          category: 'AI',
          reasoning: s.reasoning,
          confidence: s.confidence,
        }))
      );
      setPlan(res.quickPlan ?? null);
      Alert.alert('Cloud AI', 'Insights refined.');
    } catch (e) {
      Alert.alert('Cloud AI', 'Failed to refine insights.');
    } finally {
      setCloudLoading(false);
    }
  };

  const regeneratePlan = async () => {
    try {
      const latest = await StorageService.loadTasks();
      const a = AIService.analyzeTasks(latest);
      if (!a.planForDay || a.planForDay.length === 0) {
        Alert.alert('Plan My Day', 'No eligible tasks to plan. Add or un-complete tasks, or set estimates.');
      }
      setDayPlan(a.planForDay);
    } catch (e) {
      Alert.alert('Plan My Day', 'Failed to generate plan.');
    }
  };

  const getProductivityColor = (score: number) => {
    if (score >= 80) return '#4CAF50'; // Green
    if (score >= 60) return '#FF9800'; // Orange
    return '#F44336'; // Red
  };

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 1: return '#4CAF50';
      case 2: return '#FF9800';
      case 3: return '#FF5722';
      case 4: return '#F44336';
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

  if (loading) {
    return (
      <View style={styles.container}>
        <Card style={styles.loadingCard}>
          <Card.Content style={styles.loadingContent}>
            <Text>Loading AI insights...</Text>
          </Card.Content>
        </Card>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Next Up */}
      {analysis && analysis.nextUp.length > 0 && (
        <Card style={styles.suggestionsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Next Up</Title>
            {analysis.nextUp.slice(0, 3).map((t) => (
              <Surface key={t.id} style={styles.suggestionCard}>
                <View style={styles.suggestionHeader}>
                  <Text style={styles.suggestionTitle}>{t.title}</Text>
                  <Chip style={styles.priorityChip} textStyle={styles.priorityText}>Score {t.score}</Chip>
                </View>
                <Text style={styles.suggestionDescription}>Reason: {t.reason}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                  <Button mode="contained" icon="check" onPress={async () => {
                    await StorageService.updateTask(t.id, { completed: true });
                    await loadData();
                  }}>Complete</Button>
                  <Button mode="outlined" icon="timer" onPress={() => router.push('/(tabs)/timer')}>Focus Now</Button>
                </View>
              </Surface>
            ))}
          </Card.Content>
        </Card>
      )}
      {/* Productivity Overview */}
      {analysis && (
        <Card style={styles.overviewCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Productivity Overview</Title>
            
            <View style={styles.metricsContainer}>
              <Surface style={styles.metricCard}>
                <Text style={styles.metricValue}>{analysis.totalTasks}</Text>
                <Text style={styles.metricLabel}>Total Tasks</Text>
              </Surface>
              
              <Surface style={styles.metricCard}>
                <Text style={styles.metricValue}>{analysis.completedTasks}</Text>
                <Text style={styles.metricLabel}>Completed</Text>
              </Surface>
              
              <Surface style={styles.metricCard}>
                <Text style={styles.metricValue}>{analysis.completionRate}%</Text>
                <Text style={styles.metricLabel}>Completion Rate</Text>
              </Surface>
            </View>

            <View style={styles.progressContainer}>
              <Text style={styles.progressLabel}>Productivity Score</Text>
              <ProgressBar
                progress={analysis.productivityScore / 100}
                color={getProductivityColor(analysis.productivityScore)}
                style={styles.progressBar}
              />
              <Text style={styles.progressText}>{analysis.productivityScore}/100</Text>
            </View>

            <View style={styles.insightsContainer}>
              <Text style={styles.insightsTitle}>AI Insights</Text>
              {analysis.insights.map((insight, index) => (
                <Text key={index} style={styles.insightText}>• {insight}</Text>
              ))}
            </View>

            {analysis.topTags.length > 0 && (
              <View style={{ marginTop: 12 }}>
                <Text style={styles.insightsTitle}>Top Categories</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {analysis.topTags.map(tag => (
                    <Chip key={tag} style={{ alignSelf: 'flex-start' }}>{tag}</Chip>
                  ))}
                </View>
              </View>
            )}

            {analysis.projectStats.length > 0 && (
              <View style={{ marginTop: 12 }}>
                <Text style={styles.insightsTitle}>Projects</Text>
                {analysis.projectStats.map(p => (
                  <Surface key={p.project} style={{ padding: 12, borderRadius: 8, marginTop: 8 }}>
                    <Text style={{ fontWeight: '600' }}>{p.project}</Text>
                    <Text style={{ color: '#666' }}>{p.completed}/{p.total} done • {p.highPriority} high-priority • {p.completionRate}%</Text>
                  </Surface>
                ))}
              </View>
            )}
          </Card.Content>
        </Card>
      )}

      {/* AI Suggestions */}
      {suggestions.length > 0 && (
        <Card style={styles.suggestionsCard}>
          <Card.Content>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Title style={styles.sectionTitle}>AI Suggestions</Title>
            </View>
            {suggestions.map((suggestion) => (
              <Surface key={suggestion.id} style={styles.suggestionCard}>
                <View style={styles.suggestionHeader}>
                  <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
                  <Chip
                    style={[styles.priorityChip, { backgroundColor: getPriorityColor(suggestion.priority) }]}
                    textStyle={styles.priorityText}
                  >
                    {getPriorityLabel(suggestion.priority)}
                  </Chip>
                </View>
                <Text style={styles.suggestionDescription}>{suggestion.description}</Text>
                <Text style={styles.suggestionReasoning}>💡 {suggestion.reasoning}</Text>
                <View style={styles.confidenceContainer}>
                  <Text style={styles.confidenceLabel}>Confidence: {Math.round(suggestion.confidence * 100)}%</Text>
                  <ProgressBar
                    progress={suggestion.confidence}
                    color="#2196F3"
                    style={styles.confidenceBar}
                  />
                </View>
              </Surface>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Quick Plan */}
      {plan && (
        <Card style={styles.suggestionsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Quick Plan</Title>
            <Text style={styles.tipText}>Now</Text>
            {plan.now.map(t => (
              <Text key={`now-${t.id}`} style={styles.insightText}>• {t.title} — {t.reason}</Text>
            ))}
            <Divider style={{ marginVertical: 8 }} />
            <Text style={styles.tipText}>Later Today</Text>
            {plan.laterToday.map(t => (
              <Text key={`later-${t.id}`} style={styles.insightText}>• {t.title} — {t.reason}</Text>
            ))}
            <Divider style={{ marginVertical: 8 }} />
            <Text style={styles.tipText}>This Week</Text>
            {plan.thisWeek.map(t => (
              <Text key={`week-${t.id}`} style={styles.insightText}>• {t.title} — {t.reason}</Text>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Plan My Day */}
      {dayPlan && dayPlan.length > 0 ? (
        <Card style={styles.suggestionsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Plan My Day</Title>
            {dayPlan.map((b, idx) => (
              <Surface key={`${b.taskId}-${idx}`} style={styles.suggestionCard}>
                <Text style={styles.suggestionTitle}>{b.title}</Text>
                <Text style={styles.suggestionDescription}>{b.durationMinutes} minutes</Text>
              </Surface>
            ))}
            <Button mode="contained" style={{ marginTop: 8 }} onPress={regeneratePlan}>
              Regenerate Plan
            </Button>
          </Card.Content>
        </Card>
      ) : (
        <Card style={styles.suggestionsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Plan My Day</Title>
            <Text style={styles.tipText}>No plan yet. Generate a focused schedule based on task scores and estimates.</Text>
            <Button mode="contained" onPress={regeneratePlan}>Generate Plan</Button>
          </Card.Content>
        </Card>
      )}

      {/* Smart Subtasks */}
      {tasks.length > 0 && (() => {
        const subs = AIService.suggestSubtasks(tasks);
        if (subs.length === 0) return null as any;
        return (
          <Card style={styles.suggestionsCard}>
            <Card.Content>
              <Title style={styles.sectionTitle}>Smart Subtasks</Title>
              {subs.map(s => (
                <Surface key={s.taskId} style={styles.suggestionCard}>
                  <Text style={styles.suggestionTitle}>{s.taskTitle}</Text>
                  {s.subtasks.map((st, i) => (
                    <Text key={`${s.taskId}-${i}`} style={styles.insightText}>• {st}</Text>
                  ))}
                </Surface>
              ))}
            </Card.Content>
          </Card>
        )
      })()}

      {/* Productivity Tips */}
      {analysis && analysis.suggestions.length > 0 && (
        <Card style={styles.tipsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Productivity Tips</Title>
            {analysis.suggestions.map((suggestion, index) => (
              <Text key={index} style={styles.tipText}>• {suggestion}</Text>
            ))}
            <Button mode="contained" onPress={refineWithCloud} loading={cloudLoading} disabled={cloudLoading} style={{ marginTop: 8 }}>
              Refine with Cloud AI
            </Button>
          </Card.Content>
        </Card>
      )}

      {/* Quick Actions */}
      <Card style={styles.actionsCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Quick Actions</Title>
          <View style={styles.actionButtons}>
            <Button
              mode="contained"
              onPress={() => router.push('/add-task')}
              style={styles.actionButton}
              icon="plus"
            >
              Add Task
            </Button>
            <Button
              mode="outlined"
              onPress={() => router.push('/(tabs)/timer')}
              style={styles.actionButton}
              icon="timer"
            >
              Start Timer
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
  loadingCard: {
    marginBottom: 16,
  },
  loadingContent: {
    alignItems: 'center',
    padding: 32,
  },
  overviewCard: {
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    margin: 4,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  progressContainer: {
    marginBottom: 20,
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  insightsContainer: {
    marginTop: 16,
  },
  insightsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  insightText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
    lineHeight: 20,
  },
  suggestionsCard: {
    marginBottom: 16,
    elevation: 2,
  },
  suggestionCard: {
    marginBottom: 12,
    padding: 16,
    borderRadius: 8,
  },
  suggestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  suggestionTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  priorityChip: {
    alignSelf: 'flex-start',
  },
  priorityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  suggestionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  suggestionReasoning: {
    fontSize: 12,
    color: '#2196F3',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  confidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  confidenceLabel: {
    fontSize: 12,
    color: '#666',
  },
  confidenceBar: {
    flex: 1,
    height: 4,
    marginLeft: 8,
  },
  tipsCard: {
    marginBottom: 16,
    elevation: 2,
  },
  tipText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  actionsCard: {
    marginBottom: 16,
    elevation: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
});
