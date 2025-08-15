import { apiCall, apiGet, apiPost } from "./api";

export interface AnalyticsMetrics {
  totalMessages: number;
  totalContacts: number;
  totalBlasts: number;
  aiResponses: number;
  messageGrowth: number;
  contactGrowth: number;
  blastGrowth: number;
  aiGrowth: number;
  responseRate: number;
  engagement: number;
}

export interface MessageActivity {
  date: string;
  sent: number;
  received: number;
  failed: number;
  hour?: number;
}

export interface ContactActivity {
  date: string;
  newContacts: number;
  activeContacts: number;
  blockedContacts: number;
}

export interface BlastPerformance {
  campaignId: string;
  campaignName: string;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
  clickThrough: number;
  conversionRate: number;
  createdAt: Date;
}

export interface AIInsights {
  totalQueries: number;
  averageResponseTime: number;
  topIntents: Array<{ intent: string; count: number; percentage: number }>;
  sentimentAnalysis: {
    positive: number;
    neutral: number;
    negative: number;
  };
  satisfactionScore: number;
  escalationRate: number;
}

export interface DeviceStats {
  platform: string;
  count: number;
  percentage: number;
}

export interface GeographicData {
  country: string;
  region: string;
  count: number;
  percentage: number;
}

export interface TimeBasedAnalytics {
  hourlyDistribution: Array<{ hour: number; count: number }>;
  dailyDistribution: Array<{ day: string; count: number }>;
  weeklyDistribution: Array<{ week: string; count: number }>;
  monthlyDistribution: Array<{ month: string; count: number }>;
}

export interface ConversationFlow {
  stage: string;
  entryCount: number;
  exitCount: number;
  conversionRate: number;
  averageTimeSpent: number;
}

export interface RealTimeStats {
  activeUsers: number;
  messagesPerMinute: number;
  systemLoad: number;
  errorRate: number;
  uptime: number;
  lastUpdated: Date;
}

export interface CustomReport {
  id: string;
  name: string;
  description: string;
  filters: {
    dateRange: { start: Date; end: Date };
    messageTypes?: string[];
    contactLabels?: string[];
    campaigns?: string[];
  };
  metrics: string[];
  createdAt: Date;
  lastGenerated?: Date;
}

// Analytics API
export const analyticsAPI = {
  // Core Metrics
  async getMetrics(dateRange?: {
    start: Date;
    end: Date;
  }): Promise<AnalyticsMetrics> {
    try {
      const params = new URLSearchParams();
      if (dateRange) {
        params.append("start", dateRange.start.toISOString());
        params.append("end", dateRange.end.toISOString());
      }

      const response = await apiGet(`/api/analytics/metrics?${params}`);
      if (response.ok) {
        const text = await response.text();
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("Analytics API not available, using mock data");
      return {
        totalMessages: 2345,
        totalContacts: 1284,
        totalBlasts: 37,
        aiResponses: 946,
        messageGrowth: 12.5,
        contactGrowth: 18.7,
        blastGrowth: 3.2,
        aiGrowth: 4.3,
        responseRate: 89.2,
        engagement: 76.8,
      };
    }
  },

  // Message Analytics
  async getMessageActivity(
    period: "7d" | "30d" | "90d" = "7d",
    granularity: "hour" | "day" | "week" = "day",
  ): Promise<MessageActivity[]> {
    try {
      const response = await apiGet(
        `/api/analytics/messages?period=${period}&granularity=${granularity}`,
      );
      if (response.ok) {
        const text = await response.text();
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("Message activity API not available, using mock data");
      // Generate mock data based on period
      const mockData = [];
      const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        mockData.push({
          date: date.toISOString().split("T")[0],
          sent: Math.floor(Math.random() * 100) + 50,
          received: Math.floor(Math.random() * 80) + 30,
          failed: Math.floor(Math.random() * 10),
        });
      }
      return mockData;
    }
  },

  async getMessageTypes(dateRange?: {
    start: Date;
    end: Date;
  }): Promise<Array<{ type: string; count: number; percentage: number }>> {
    const params = new URLSearchParams();
    if (dateRange) {
      params.append("start", dateRange.start.toISOString());
      params.append("end", dateRange.end.toISOString());
    }

    const response = await apiGet(`/api/analytics/message-types?${params}`);
    if (!response.ok) throw new Error("Failed to fetch message types");
    return await response.json();
  },

  // Contact Analytics
  async getContactActivity(
    period: "7d" | "30d" | "90d" = "30d",
  ): Promise<ContactActivity[]> {
    try {
      const response = await apiGet(`/api/analytics/contacts?period=${period}`);
      if (response.ok) {
        const text = await response.text();
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("Contact activity API not available, using mock data");
      const mockData = [];
      const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        mockData.push({
          date: date.toISOString().split("T")[0],
          newContacts: Math.floor(Math.random() * 20) + 5,
          activeContacts: Math.floor(Math.random() * 100) + 200,
          blockedContacts: Math.floor(Math.random() * 5),
        });
      }
      return mockData;
    }
  },

  async getContactSegments(): Promise<
    Array<{ segment: string; count: number; percentage: number }>
  > {
    const response = await apiGet("/api/analytics/contact-segments");
    if (!response.ok) throw new Error("Failed to fetch contact segments");
    return await response.json();
  },

  // Blast Analytics
  async getBlastPerformance(limit = 10): Promise<BlastPerformance[]> {
    try {
      const response = await apiGet(
        `/api/analytics/blast-performance?limit=${limit}`,
      );
      if (response.ok) {
        const text = await response.text();
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("Blast performance API not available, using mock data");
      return [
        {
          campaignId: "1",
          campaignName: "Summer Sale",
          sent: 2345,
          delivered: 2298,
          read: 1876,
          failed: 47,
          clickThrough: 234,
          conversionRate: 12.5,
          createdAt: new Date(Date.now() - 86400000),
        },
        {
          campaignId: "2",
          campaignName: "Product Launch",
          sent: 1567,
          delivered: 1534,
          read: 1203,
          failed: 33,
          clickThrough: 156,
          conversionRate: 10.2,
          createdAt: new Date(Date.now() - 172800000),
        },
      ];
    }
  },

  async getBlastTrends(
    period: "7d" | "30d" | "90d" = "30d",
  ): Promise<Array<{ date: string; campaigns: number; success: number }>> {
    const response = await apiGet(
      `/api/analytics/blast-trends?period=${period}`,
    );
    if (!response.ok) throw new Error("Failed to fetch blast trends");
    return await response.json();
  },

  // AI Analytics
  async getAIInsights(dateRange?: {
    start: Date;
    end: Date;
  }): Promise<AIInsights> {
    try {
      const params = new URLSearchParams();
      if (dateRange) {
        params.append("start", dateRange.start.toISOString());
        params.append("end", dateRange.end.toISOString());
      }

      const response = await apiGet(`/api/analytics/ai-insights?${params}`);
      if (response.ok) {
        const text = await response.text();
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("AI insights API not available, using mock data");
      return {
        totalQueries: 946,
        averageResponseTime: 1200,
        topIntents: [
          { intent: "greeting", count: 234, percentage: 24.7 },
          { intent: "support", count: 189, percentage: 19.9 },
          { intent: "pricing", count: 156, percentage: 16.5 },
        ],
        sentimentAnalysis: {
          positive: 67.8,
          neutral: 25.3,
          negative: 6.9,
        },
        satisfactionScore: 4.2,
        escalationRate: 8.7,
      };
    }
  },

  async getAIConversationFlow(): Promise<ConversationFlow[]> {
    const response = await apiGet("/api/analytics/ai-conversation-flow");
    if (!response.ok) throw new Error("Failed to fetch conversation flow");
    return await response.json();
  },

  // Advanced Analytics
  async getDeviceStats(): Promise<DeviceStats[]> {
    try {
      const response = await apiGet("/api/analytics/device-stats");
      if (response.ok) {
        const text = await response.text();
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("Device stats API not available, using mock data");
      return [
        { platform: "Android", count: 756, percentage: 58.9 },
        { platform: "iPhone", count: 432, percentage: 33.6 },
        { platform: "Web", count: 96, percentage: 7.5 },
      ];
    }
  },

  async getGeographicData(): Promise<GeographicData[]> {
    const response = await apiGet("/api/analytics/geographic");
    if (!response.ok) throw new Error("Failed to fetch geographic data");
    return await response.json();
  },

  async getTimeBasedAnalytics(
    metric: "messages" | "contacts" | "ai_responses" = "messages",
  ): Promise<TimeBasedAnalytics> {
    try {
      const response = await apiGet(
        `/api/analytics/time-based?metric=${metric}`,
      );
      if (response.ok) {
        const text = await response.text();
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("Time-based analytics API not available, using mock data");
      return {
        hourlyDistribution: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          count: Math.floor(Math.random() * 50) + 10,
        })),
        dailyDistribution: [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri",
          "Sat",
          "Sun",
        ].map((day) => ({
          day,
          count: Math.floor(Math.random() * 200) + 100,
        })),
        weeklyDistribution: Array.from({ length: 4 }, (_, i) => ({
          week: `Week ${i + 1}`,
          count: Math.floor(Math.random() * 500) + 300,
        })),
        monthlyDistribution: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map(
          (month) => ({
            month,
            count: Math.floor(Math.random() * 1000) + 500,
          }),
        ),
      };
    }
  },

  // Real-time Analytics
  async getRealTimeStats(): Promise<RealTimeStats> {
    try {
      const response = await apiGet("/api/analytics/realtime");
      if (response.ok) {
        const text = await response.text();
        if (text.startsWith("<!")) {
          throw new Error("API endpoint not available");
        }
        return JSON.parse(text);
      }
      throw new Error("API call failed");
    } catch (error) {
      console.warn("Real-time stats API not available, using mock data");
      return {
        activeUsers: 47,
        messagesPerMinute: 23,
        systemLoad: 78,
        errorRate: 0.2,
        uptime: 99.8,
        lastUpdated: new Date(),
      };
    }
  },

  // Custom Reports
  async getCustomReports(): Promise<CustomReport[]> {
    const response = await apiGet("/api/analytics/reports");
    if (!response.ok) throw new Error("Failed to fetch custom reports");
    return await response.json();
  },

  async createCustomReport(
    report: Omit<CustomReport, "id" | "createdAt" | "lastGenerated">,
  ): Promise<CustomReport> {
    const response = await apiPost("/api/analytics/reports", report);
    if (!response.ok) throw new Error("Failed to create custom report");
    return await response.json();
  },

  async generateReport(reportId: string): Promise<{ downloadUrl: string }> {
    const response = await apiPost(
      `/api/analytics/reports/${reportId}/generate`,
    );
    if (!response.ok) throw new Error("Failed to generate report");
    return await response.json();
  },

  // Export Functions
  async exportData(
    type: "messages" | "contacts" | "blasts" | "ai",
    format: "csv" | "xlsx" | "json" = "csv",
    dateRange?: { start: Date; end: Date },
  ): Promise<{ downloadUrl: string }> {
    const params = new URLSearchParams();
    params.append("format", format);
    if (dateRange) {
      params.append("start", dateRange.start.toISOString());
      params.append("end", dateRange.end.toISOString());
    }

    const response = await apiPost(`/api/analytics/export/${type}?${params}`);
    if (!response.ok) throw new Error("Failed to export data");
    return await response.json();
  },

  // Comparative Analytics
  async getComparativeAnalytics(
    metric: string,
    periods: Array<{ start: Date; end: Date; label: string }>,
  ): Promise<Array<{ period: string; value: number; change: number }>> {
    const response = await apiPost("/api/analytics/compare", {
      metric,
      periods,
    });
    if (!response.ok) throw new Error("Failed to fetch comparative analytics");
    return await response.json();
  },

  // Predictive Analytics
  async getPredictions(
    metric: "messages" | "contacts" | "revenue",
    days: number = 30,
  ): Promise<Array<{ date: string; predicted: number; confidence: number }>> {
    const response = await apiGet(
      `/api/analytics/predictions?metric=${metric}&days=${days}`,
    );
    if (!response.ok) throw new Error("Failed to fetch predictions");
    return await response.json();
  },
};
