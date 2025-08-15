import { api } from './api';

// Types
export interface FlowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: {
    label: string;
    type: string;
    config: any;
  };
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface Flow {
  id?: string;
  name: string;
  description?: string;
  flow: {
    nodes: FlowNode[];
    edges: FlowEdge[];
    viewport?: { x: number; y: number; zoom: number };
  };
  status: 'draft' | 'active' | 'inactive';
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export interface FlowListItem {
  id: string;
  name: string;
  description?: string;
  status: 'draft' | 'active' | 'inactive';
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  version: number;
  nodeCount: number;
  edgeCount: number;
}

export interface ExecutionResult {
  success: boolean;
  steps: Array<{
    nodeId: string;
    nodeType: string;
    nodeLabel: string;
    status: 'success' | 'error' | 'skipped';
    input?: any;
    output?: any;
    error?: string;
    duration: number;
    timestamp: string;
  }>;
  output?: {
    responses: Array<{
      type: 'text' | 'image' | 'video' | 'audio' | 'document';
      content: string;
      metadata?: any;
    }>;
    variables: Record<string, any>;
  };
  error?: string;
  duration: number;
}

// API functions
export const flowApi = {
  // Get all flows
  async getFlows(filters?: {
    status?: string;
    tag?: string;
    search?: string;
  }): Promise<FlowListItem[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.tag) params.append('tag', filters.tag);
    if (filters?.search) params.append('search', filters.search);

    const response = await api.get(`/flows?${params.toString()}`);
    return response.data;
  },

  // Get specific flow
  async getFlow(id: string): Promise<Flow> {
    const response = await api.get(`/flows/${id}`);
    return response.data;
  },

  // Create new flow
  async createFlow(flow: Omit<Flow, 'id'>): Promise<Flow> {
    const response = await api.post('/flows', flow);
    return response.data;
  },

  // Update flow
  async updateFlow(id: string, updates: Partial<Flow>): Promise<Flow> {
    const response = await api.put(`/flows/${id}`, updates);
    return response.data;
  },

  // Delete flow
  async deleteFlow(id: string): Promise<void> {
    await api.delete(`/flows/${id}`);
  },

  // Duplicate flow
  async duplicateFlow(id: string, name?: string): Promise<Flow> {
    const response = await api.post(`/flows/${id}/duplicate`, { name });
    return response.data;
  },

  // Activate flow
  async activateFlow(id: string): Promise<Flow> {
    const response = await api.post(`/flows/${id}/activate`);
    return response.data;
  },

  // Deactivate flow
  async deactivateFlow(id: string): Promise<Flow> {
    const response = await api.post(`/flows/${id}/deactivate`);
    return response.data;
  },

  // Execute flow
  async executeFlow(
    flowId: string,
    input: {
      message: string;
      from: string;
      timestamp?: string;
    },
    context?: {
      userId?: string;
      sessionId?: string;
      variables?: Record<string, any>;
    }
  ): Promise<ExecutionResult> {
    const response = await api.post('/flow-execution/execute', {
      flowId,
      input,
      context,
    });
    return response.data;
  },

  // Test execute flow (simulation mode)
  async testFlow(
    flow: {
      nodes: FlowNode[];
      edges: FlowEdge[];
    },
    input: {
      message: string;
      from: string;
      timestamp?: string;
    }
  ): Promise<ExecutionResult> {
    const response = await api.post('/flow-execution/test', {
      flow,
      input,
    });
    return response.data;
  },
};

// Flow validation helpers
export const flowValidation = {
  validateFlow(flow: Flow): string[] {
    const errors: string[] = [];

    if (!flow.name || flow.name.trim().length === 0) {
      errors.push('Flow name is required');
    }

    if (!flow.flow.nodes || flow.flow.nodes.length === 0) {
      errors.push('Flow must have at least one node');
    }

    const triggerNodes = flow.flow.nodes.filter(node => node.data.type === 'trigger');
    if (triggerNodes.length === 0) {
      errors.push('Flow must have at least one trigger node');
    }

    const endNodes = flow.flow.nodes.filter(node => node.data.type === 'end');
    if (endNodes.length === 0) {
      errors.push('Flow must have at least one end node');
    }

    // Check for orphaned nodes (nodes without connections)
    const connectedNodeIds = new Set();
    flow.flow.edges.forEach(edge => {
      connectedNodeIds.add(edge.source);
      connectedNodeIds.add(edge.target);
    });

    const orphanedNodes = flow.flow.nodes.filter(
      node => !connectedNodeIds.has(node.id) && node.data.type !== 'trigger'
    );

    if (orphanedNodes.length > 0) {
      errors.push(`Found ${orphanedNodes.length} disconnected nodes`);
    }

    return errors;
  },

  validateNode(node: FlowNode): string[] {
    const errors: string[] = [];

    if (!node.data.label || node.data.label.trim().length === 0) {
      errors.push('Node label is required');
    }

    // Node-specific validation
    switch (node.data.type) {
      case 'condition':
        if (!node.data.config?.value) {
          errors.push('Condition value is required');
        }
        break;

      case 'ai-response':
        if (!node.data.config?.prompt) {
          errors.push('AI prompt is required');
        }
        break;

      case 'send-message':
        if (!node.data.config?.content && node.data.config?.messageType === 'text') {
          errors.push('Message content is required');
        }
        break;

      case 'google-sheets':
        if (!node.data.config?.spreadsheetId) {
          errors.push('Spreadsheet ID is required');
        }
        break;

      case 'api-call':
        if (!node.data.config?.url) {
          errors.push('API URL is required');
        }
        break;
    }

    return errors;
  },
};

// Flow execution helpers
export const flowExecution = {
  formatExecutionTime(duration: number): string {
    if (duration < 1000) {
      return `${duration}ms`;
    } else if (duration < 60000) {
      return `${(duration / 1000).toFixed(1)}s`;
    } else {
      return `${(duration / 60000).toFixed(1)}m`;
    }
  },

  getExecutionStatus(result: ExecutionResult): 'success' | 'warning' | 'error' {
    if (!result.success) return 'error';
    
    const hasErrors = result.steps.some(step => step.status === 'error');
    if (hasErrors) return 'error';
    
    const hasSkipped = result.steps.some(step => step.status === 'skipped');
    if (hasSkipped) return 'warning';
    
    return 'success';
  },

  extractVariables(result: ExecutionResult): Record<string, any> {
    return result.output?.variables || {};
  },

  extractResponses(result: ExecutionResult) {
    return result.output?.responses || [];
  },
};

// Default flow templates
export const flowTemplates = {
  basic: (): Flow => ({
    name: 'Basic Flow',
    description: 'A simple flow template',
    flow: {
      nodes: [
        {
          id: 'trigger-1',
          type: 'trigger',
          position: { x: 250, y: 50 },
          data: {
            label: 'Message Received',
            type: 'trigger',
            config: {
              triggerType: 'message_received',
            },
          },
        },
        {
          id: 'message-1',
          type: 'send-message',
          position: { x: 250, y: 200 },
          data: {
            label: 'Welcome Message',
            type: 'send-message',
            config: {
              messageType: 'text',
              content: 'Welcome! How can I help you today?',
            },
          },
        },
        {
          id: 'end-1',
          type: 'end',
          position: { x: 250, y: 350 },
          data: {
            label: 'End Flow',
            type: 'end',
            config: {
              endType: 'success',
              message: 'Thank you for contacting us!',
            },
          },
        },
      ],
      edges: [
        {
          id: 'e1-2',
          source: 'trigger-1',
          target: 'message-1',
        },
        {
          id: 'e2-3',
          source: 'message-1',
          target: 'end-1',
        },
      ],
    },
    status: 'draft',
  }),

  withAI: (): Flow => ({
    name: 'AI Assistant Flow',
    description: 'Flow with AI response capability',
    flow: {
      nodes: [
        {
          id: 'trigger-1',
          type: 'trigger',
          position: { x: 100, y: 50 },
          data: {
            label: 'Message Received',
            type: 'trigger',
            config: {
              triggerType: 'message_received',
            },
          },
        },
        {
          id: 'ai-1',
          type: 'ai-response',
          position: { x: 100, y: 200 },
          data: {
            label: 'AI Assistant',
            type: 'ai-response',
            config: {
              model: 'gpt-4o',
              prompt: 'You are a helpful customer service assistant. Answer the user\'s question politely and professionally.',
              temperature: 0.7,
            },
          },
        },
        {
          id: 'end-1',
          type: 'end',
          position: { x: 100, y: 350 },
          data: {
            label: 'End Flow',
            type: 'end',
            config: {
              endType: 'success',
            },
          },
        },
      ],
      edges: [
        {
          id: 'e1-2',
          source: 'trigger-1',
          target: 'ai-1',
        },
        {
          id: 'e2-3',
          source: 'ai-1',
          target: 'end-1',
        },
      ],
    },
    status: 'draft',
  }),

  leadCapture: (): Flow => ({
    name: 'Lead Capture Flow',
    description: 'Capture leads and save to Google Sheets',
    flow: {
      nodes: [
        {
          id: 'trigger-1',
          type: 'trigger',
          position: { x: 150, y: 50 },
          data: {
            label: 'Interest Message',
            type: 'trigger',
            config: {
              triggerType: 'keyword_match',
              keywords: 'interested, info, price, quote',
            },
          },
        },
        {
          id: 'message-1',
          type: 'send-message',
          position: { x: 150, y: 150 },
          data: {
            label: 'Ask for Name',
            type: 'send-message',
            config: {
              messageType: 'text',
              content: 'Thanks for your interest! What\'s your name?',
            },
          },
        },
        {
          id: 'sheets-1',
          type: 'google-sheets',
          position: { x: 150, y: 250 },
          data: {
            label: 'Save Lead',
            type: 'google-sheets',
            config: {
              spreadsheetId: 'your-spreadsheet-id',
              range: 'Leads!A:C',
              action: 'append',
              dataMapping: '{"name": "{{user.name}}", "phone": "{{user.phone}}", "timestamp": "{{timestamp}}"}',
            },
          },
        },
        {
          id: 'end-1',
          type: 'end',
          position: { x: 150, y: 350 },
          data: {
            label: 'End Flow',
            type: 'end',
            config: {
              endType: 'success',
              message: 'Thank you! We\'ll be in touch soon.',
            },
          },
        },
      ],
      edges: [
        {
          id: 'e1-2',
          source: 'trigger-1',
          target: 'message-1',
        },
        {
          id: 'e2-3',
          source: 'message-1',
          target: 'sheets-1',
        },
        {
          id: 'e3-4',
          source: 'sheets-1',
          target: 'end-1',
        },
      ],
    },
    status: 'draft',
  }),
};
