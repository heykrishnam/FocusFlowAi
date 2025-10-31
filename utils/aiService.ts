import { Task } from './storage';

export interface TaskAnalysis {
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  averagePriority: number;
  mostCommonCategory: string;
  productivityScore: number;
  suggestions: string[];
  insights: string[];
  nextUp: RankedTask[];
  topTags: string[];
  projectStats: ProjectStat[];
  planForDay: PlanBlock[];
}

export interface ProjectStat {
  project: string;
  total: number;
  completed: number;
  highPriority: number;
  completionRate: number;
}

export interface PlanBlock {
  taskId: string;
  title: string;
  durationMinutes: number;
}

export interface TaskSuggestion {
  id: string;
  title: string;
  description: string;
  priority: number;
  category: string;
  reasoning: string;
  confidence: number;
}

export interface RankedTask {
  id: string;
  title: string;
  score: number;
  reason: string;
  dueInDays?: number | null;
  estMinutes?: number | null;
}

export interface QuickPlan {
  now: RankedTask[];
  laterToday: RankedTask[];
  thisWeek: RankedTask[];
}

export class AIService {
  // Analyze task patterns and provide insights
  static analyzeTasks(tasks: Task[]): TaskAnalysis {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    
    // Calculate average priority
    const averagePriority = totalTasks > 0 
      ? tasks.reduce((sum, task) => sum + task.priority, 0) / totalTasks 
      : 0;

    // Analyze task categories based on keywords
    const categories = this.categorizeTasks(tasks);
    const mostCommonCategory = this.getMostCommonCategory(categories);
    const topTags = Object.entries(categories)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name);

    // Calculate productivity score
    const productivityScore = this.calculateProductivityScore(tasks, completionRate);

    // Generate suggestions
    const suggestions = this.generateSuggestions(tasks, completionRate, averagePriority);
    
    // Generate insights
    const insights = this.generateInsights(tasks, completionRate, averagePriority);

    // Rank next actionable tasks
    const ranked = this.rankTasks(tasks).slice(0, 5);

    // Project stats
    const projectStats = this.computeProjectStats(tasks);

    // Plan for day (rough schedule)
    const planForDay = this.buildPlanForDay(tasks);

    return {
      totalTasks,
      completedTasks,
      completionRate: Math.round(completionRate * 100) / 100,
      averagePriority: Math.round(averagePriority * 100) / 100,
      mostCommonCategory,
      productivityScore,
      suggestions,
      insights,
      nextUp: ranked,
      topTags,
      projectStats,
      planForDay,
    };
  }

  // Generate AI-powered task suggestions
  static generateTaskSuggestions(tasks: Task[], userPreferences?: any): TaskSuggestion[] {
    const suggestions: TaskSuggestion[] = [];
    
    // Analyze patterns in existing tasks
    const patterns = this.analyzeTaskPatterns(tasks);
    
    // Generate suggestions based on patterns
    if (patterns.hasWorkTasks && !patterns.hasBreakReminder) {
      suggestions.push({
        id: 'break-reminder',
        title: 'Take a 5-minute break',
        description: 'You\'ve been working on tasks for a while. Consider taking a short break to maintain productivity.',
        priority: 2,
        category: 'Wellness',
        reasoning: 'Based on your work pattern, a break would help maintain focus',
        confidence: 0.8
      });
    }

    if (patterns.hasHighPriorityTasks && patterns.completionRate < 70) {
      suggestions.push({
        id: 'focus-suggestion',
        title: 'Focus on high-priority tasks',
        description: 'You have several high-priority tasks. Consider using the Pomodoro timer to focus on them.',
        priority: 3,
        category: 'Productivity',
        reasoning: 'High-priority tasks need focused attention',
        confidence: 0.9
      });
    }

    if (patterns.oldestIncompleteAge > 3) {
      suggestions.push({
        id: 'review-old-tasks',
        title: 'Review old incomplete tasks',
        description: 'You have tasks that have been incomplete for a while. Consider updating or removing them.',
        priority: 2,
        category: 'Organization',
        reasoning: 'Old incomplete tasks may need attention or removal',
        confidence: 0.7
      });
    }

    // Time-based suggestions
    const currentHour = new Date().getHours();
    if (currentHour >= 9 && currentHour <= 11) {
      suggestions.push({
        id: 'morning-planning',
        title: 'Plan your day',
        description: 'Morning is a great time to plan your day. Review your tasks and set priorities.',
        priority: 2,
        category: 'Planning',
        reasoning: 'Morning planning improves daily productivity',
        confidence: 0.8
      });
    }

    if (currentHour >= 14 && currentHour <= 16) {
      suggestions.push({
        id: 'afternoon-review',
        title: 'Review afternoon progress',
        description: 'Check your progress and adjust your remaining tasks for the day.',
        priority: 2,
        category: 'Review',
        reasoning: 'Mid-afternoon review helps maintain momentum',
        confidence: 0.7
      });
    }

    return suggestions;
  }

  // Categorize tasks based on keywords
  private static categorizeTasks(tasks: Task[]): Record<string, number> {
    const categories: Record<string, number> = {};
    
    tasks.forEach(task => {
      const text = `${task.title} ${task.description}`.toLowerCase();
      
      if (text.includes('work') || text.includes('meeting') || text.includes('project')) {
        categories['Work'] = (categories['Work'] || 0) + 1;
      }
      if (text.includes('health') || text.includes('exercise') || text.includes('doctor')) {
        categories['Health'] = (categories['Health'] || 0) + 1;
      }
      if (text.includes('study') || text.includes('learn') || text.includes('course')) {
        categories['Learning'] = (categories['Learning'] || 0) + 1;
      }
      if (text.includes('home') || text.includes('clean') || text.includes('grocery')) {
        categories['Personal'] = (categories['Personal'] || 0) + 1;
      }
      if (text.includes('urgent') || text.includes('asap') || text.includes('deadline')) {
        categories['Urgent'] = (categories['Urgent'] || 0) + 1;
      }
      if (/(focus|pomodoro|timer)/.test(text)) {
        categories['Focus'] = (categories['Focus'] || 0) + 1;
      }
      if (/(email|inbox|reply|follow up)/.test(text)) {
        categories['Communication'] = (categories['Communication'] || 0) + 1;
      }
      if (/(bug|fix|deploy|release)/.test(text)) {
        categories['Engineering'] = (categories['Engineering'] || 0) + 1;
      }
    });

    return categories;
  }

  private static computeProjectStats(tasks: Task[]): ProjectStat[] {
    const byProject: Record<string, { total: number; completed: number; highPriority: number }> = {};
    tasks.forEach(t => {
      const key = t.project?.trim() || 'General';
      byProject[key] = byProject[key] || { total: 0, completed: 0, highPriority: 0 };
      byProject[key].total += 1;
      if (t.completed) byProject[key].completed += 1;
      if (t.priority >= 3) byProject[key].highPriority += 1;
    });
    return Object.entries(byProject).map(([project, v]) => ({
      project,
      total: v.total,
      completed: v.completed,
      highPriority: v.highPriority,
      completionRate: v.total > 0 ? Math.round((v.completed / v.total) * 100) : 0,
    })).sort((a,b) => b.total - a.total);
  }

  // Build a simple plan: stack focus blocks of ~estimate or 25m chunks until ~3 blocks
  private static buildPlanForDay(tasks: Task[]): PlanBlock[] {
    const ranked = this.rankTasks(tasks);
    const blocks: PlanBlock[] = [];
    let totalPlanned = 0;
    for (const t of ranked) {
      if (blocks.length >= 6 || totalPlanned >= 150) break; // cap ~2.5h
      const est = t.estMinutes ?? 25;
      const duration = Math.max(20, Math.min(60, est));
      blocks.push({ taskId: t.id, title: t.title, durationMinutes: duration });
      totalPlanned += duration;
    }
    return blocks;
  }

  // Generate smart subtask suggestions for large tasks or keywords
  static suggestSubtasks(tasks: Task[]): { taskId: string; taskTitle: string; subtasks: string[] }[] {
    const results: { taskId: string; taskTitle: string; subtasks: string[] }[] = [];
    for (const t of tasks) {
      if (t.completed) continue;
      const text = `${t.title} ${t.description}`.toLowerCase();
      const est = t.estimateMinutes ?? 0;
      if (est >= 90 || /(report|design|feature|refactor|research|presentation)/.test(text)) {
        const base = t.title.replace(/[:.]/g, '').trim();
        const subtasks = [
          `Outline: ${base}`,
          `Draft: ${base}`,
          `Review & polish: ${base}`,
        ];
        if (/(research|investigate|explore)/.test(text)) {
          subtasks.unshift(`Research background: ${base}`);
        }
        results.push({ taskId: t.id, taskTitle: t.title, subtasks });
      }
    }
    return results;
  }

  private static getMostCommonCategory(categories: Record<string, number>): string {
    const entries = Object.entries(categories);
    if (entries.length === 0) return 'General';
    
    return entries.reduce((max, current) => 
      current[1] > max[1] ? current : max
    )[0];
  }

  private static calculateProductivityScore(tasks: Task[], completionRate: number): number {
    let score = completionRate;
    
    // Bonus for completing high-priority tasks
    const highPriorityCompleted = tasks.filter(task => task.completed && task.priority >= 3).length;
    const highPriorityTotal = tasks.filter(task => task.priority >= 3).length;
    
    if (highPriorityTotal > 0) {
      const highPriorityRate = (highPriorityCompleted / highPriorityTotal) * 100;
      score += highPriorityRate * 0.2; // 20% bonus for high-priority completion
    }
    
    // Bonus for recent task completion
    const recentTasks = tasks.filter(task => {
      const taskDate = new Date(task.createdAt);
      const daysDiff = (Date.now() - taskDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysDiff <= 7 && task.completed;
    });
    
    if (recentTasks.length > 0) {
      score += Math.min(recentTasks.length * 5, 20); // Up to 20 points for recent activity
    }
    
    return Math.min(Math.round(score), 100);
  }

  private static generateSuggestions(tasks: Task[], completionRate: number, averagePriority: number): string[] {
    const suggestions: string[] = [];
    
    if (completionRate < 50) {
      suggestions.push('Try breaking down large tasks into smaller, manageable pieces');
    }
    
    if (averagePriority < 2.5) {
      suggestions.push('Consider adding more high-priority tasks to focus on important work');
    }
    
    if (tasks.length > 10) {
      suggestions.push('You have many tasks. Consider using the Pomodoro timer to focus on one at a time');
    }
    
    if (completionRate > 80) {
      suggestions.push('Great job! You\'re maintaining high productivity. Keep it up!');
    }
    
    const incompleteTasks = tasks.filter(task => !task.completed);
    if (incompleteTasks.length > 5) {
      suggestions.push('You have several incomplete tasks. Consider reviewing and prioritizing them');
    }
    
    return suggestions;
  }

  private static generateInsights(tasks: Task[], completionRate: number, averagePriority: number): string[] {
    const insights: string[] = [];
    
    if (tasks.length === 0) {
      insights.push('Start by adding your first task to begin tracking your productivity');
      return insights;
    }
    
    insights.push(`You have ${tasks.length} total tasks with a ${completionRate.toFixed(1)}% completion rate`);
    
    if (completionRate > 70) {
      insights.push('You\'re maintaining excellent productivity! Your completion rate is above average');
    } else if (completionRate < 30) {
      insights.push('Consider focusing on completing tasks one at a time to improve your productivity');
    }
    
    const highPriorityTasks = tasks.filter(task => task.priority >= 3);
    if (highPriorityTasks.length > 0) {
      insights.push(`You have ${highPriorityTasks.length} high-priority tasks that need attention`);
    }
    
    const recentTasks = tasks.filter(task => {
      const taskDate = new Date(task.createdAt);
      const daysDiff = (Date.now() - taskDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysDiff <= 1;
    });
    
    if (recentTasks.length > 0) {
      insights.push(`You've been active today with ${recentTasks.length} recent tasks`);
    }
    
    return insights;
  }

  // New: Rank tasks by urgency, priority, and recency
  private static rankTasks(tasks: Task[]): RankedTask[] {
    const now = new Date();
    const scored: RankedTask[] = tasks
      .filter(t => !t.completed)
      .map(t => {
        const dueInDays = this.parseDueInDays(t, now);
        const estMinutes = this.parseEffortMinutes(t);
        const urgency = this.urgencyScore(t, now, dueInDays); // 0..100
        const priority = (t.priority / 4) * 100; // 1..4 -> 25..100
        const recency = this.recencyScore(t, now); // 0..40
        const effort = estMinutes ? Math.max(10, Math.min(120, estMinutes)) : 60;
        const effortBoost = effort <= 30 ? 8 : effort <= 60 ? 4 : 0; // quick wins
        const score = Math.round(urgency * 0.5 + priority * 0.32 + recency * 0.13 + effortBoost);
        const reason = this.buildReason(t, urgency, priority, recency, dueInDays, estMinutes);
        return { id: t.id, title: t.title, score, reason, dueInDays, estMinutes };
      })
      .sort((a, b) => b.score - a.score);
    return scored;
  }

  private static buildReason(t: Task, urgency: number, priority: number, recency: number, dueInDays?: number | null, estMinutes?: number | null): string {
    const parts: string[] = [];
    if (urgency >= 70) parts.push('time-sensitive');
    if (priority >= 75) parts.push('high priority');
    if (recency >= 25) parts.push('recently added');
    if (typeof dueInDays === 'number') {
      if (dueInDays <= 0) parts.push('due today');
      else if (dueInDays === 1) parts.push('due tomorrow');
      else if (dueInDays <= 7) parts.push(`due in ${dueInDays}d`);
    }
    if (typeof estMinutes === 'number') parts.push(`~${estMinutes}m`);
    if (parts.length === 0) parts.push('good next step');
    return parts.join(' • ');
  }

  // Basic NLP-like detectors (local, deterministic)
  private static urgencyScore(task: Task, now: Date, dueInDays?: number | null): number {
    const text = `${task.title} ${task.description}`.toLowerCase();
    let score = 0;
    // Keyword-based urgency
    if (/(today|eod|tonight|urgent|asap|now)/.test(text)) score += 60;
    if (/(tomorrow|morning|noon)/.test(text)) score += 40;
    if (/(next week|sometime)/.test(text)) score += 10;
    // Date hints (very simple)
    const weekday = /(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/.test(text) ? 25 : 0;
    score += weekday;
    // Parsed due date influence
    if (typeof dueInDays === 'number') {
      if (dueInDays <= 0) score += 50;
      else if (dueInDays === 1) score += 35;
      else if (dueInDays <= 3) score += 20;
      else if (dueInDays <= 7) score += 10;
    }
    // Older tasks: gently increase urgency over time
    const created = new Date(task.createdAt).getTime();
    const days = Math.max(0, Math.floor((now.getTime() - created) / (1000 * 60 * 60 * 24)));
    score += Math.min(days * 2, 30); // up to +30
    return Math.min(score, 100);
  }

  private static recencyScore(task: Task, now: Date): number {
    const created = new Date(task.createdAt).getTime();
    const days = Math.max(0, (now.getTime() - created) / (1000 * 60 * 60 * 24));
    // Recent tasks get up to +40, decays over ~7 days
    const score = Math.max(0, 40 - (days / 7) * 40);
    return Math.round(score);
  }

  // Parse due date hints from text; returns days from now or null
  private static parseDueInDays(task: Task, now: Date): number | null {
    const text = `${task.title} ${task.description}`.toLowerCase();
    // today / tomorrow
    if (/(today|eod|tonight)\b/.test(text)) return 0;
    if (/\btomorrow\b/.test(text)) return 1;
    // in N days
    const inDays = text.match(/in\s+(\d{1,2})\s*days?/);
    if (inDays) return Math.min(30, parseInt(inDays[1], 10));
    // weekday approximation
    const weekdays = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
    for (let i = 0; i < 7; i++) {
      const name = weekdays[i];
      if (text.includes(name)) {
        const target = i;
        const delta = (target - now.getDay() + 7) % 7;
        return delta === 0 ? 7 : delta; // next occurrence
      }
    }
    // date formats: 2025-12-31 or 12/31
    const iso = text.match(/(20\d\d)-(\d{1,2})-(\d{1,2})/);
    if (iso) {
      const d = new Date(parseInt(iso[1],10), parseInt(iso[2],10)-1, parseInt(iso[3],10));
      return Math.max(0, Math.round((d.getTime() - now.getTime())/(1000*60*60*24)));
    }
    const md = text.match(/\b(\d{1,2})\/(\d{1,2})\b/);
    if (md) {
      const year = now.getFullYear();
      const d = new Date(year, parseInt(md[1],10)-1, parseInt(md[2],10));
      return Math.max(0, Math.round((d.getTime() - now.getTime())/(1000*60*60*24)));
    }
    return null;
  }

  // Parse effort minutes from strings like 30m, 45 min, 2h, 1.5h
  private static parseEffortMinutes(task: Task): number | null {
    const text = `${task.title} ${task.description}`.toLowerCase();
    const hm = text.match(/(\d+(?:\.\d+)?)\s*h/);
    if (hm) return Math.round(parseFloat(hm[1]) * 60);
    const mm = text.match(/(\d{1,3})\s*(m|min|minutes?)\b/);
    if (mm) return Math.min(480, parseInt(mm[1], 10));
    return null;
  }

  // Optional: quick plan bucketing based on urgency/priority
  static buildQuickPlan(tasks: Task[]): QuickPlan {
    const ranked = this.rankTasks(tasks);
    const now = ranked.filter(t => t.score >= 75).slice(0, 3);
    const laterToday = ranked.filter(t => t.score >= 55 && t.score < 75).slice(0, 4);
    const thisWeek = ranked.filter(t => t.score < 55).slice(0, 5);
    return { now, laterToday, thisWeek };
  }

  private static analyzeTaskPatterns(tasks: Task[]): {
    hasWorkTasks: boolean;
    hasBreakReminder: boolean;
    hasHighPriorityTasks: boolean;
    completionRate: number;
    oldestIncompleteAge: number;
  } {
    const workKeywords = ['work', 'meeting', 'project', 'office', 'client'];
    const hasWorkTasks = tasks.some(task => 
      workKeywords.some(keyword => 
        task.title.toLowerCase().includes(keyword) || 
        task.description.toLowerCase().includes(keyword)
      )
    );
    
    const hasBreakReminder = tasks.some(task => 
      task.title.toLowerCase().includes('break') || 
      task.title.toLowerCase().includes('rest')
    );
    
    const hasHighPriorityTasks = tasks.some(task => task.priority >= 3);
    const completionRate = tasks.length > 0 ? (tasks.filter(t => t.completed).length / tasks.length) * 100 : 0;
    
    const incompleteTasks = tasks.filter(task => !task.completed);
    const oldestIncompleteAge = incompleteTasks.length > 0 
      ? Math.max(...incompleteTasks.map(task => {
          const taskDate = new Date(task.createdAt);
          return (Date.now() - taskDate.getTime()) / (1000 * 60 * 60 * 24);
        }))
      : 0;
    
    return {
      hasWorkTasks,
      hasBreakReminder,
      hasHighPriorityTasks,
      completionRate,
      oldestIncompleteAge
    };
  }
}
