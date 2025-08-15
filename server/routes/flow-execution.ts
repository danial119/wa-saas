import express from 'express';
import { z } from 'zod';

const router = express.Router();

// Execution request schema
const ExecuteFlowSchema = z.object({
  flowId: z.string(),
  input: z.object({
    message: z.string(),
    from: z.string(),
    timestamp: z.string().optional(),
  }),
  context: z.object({
    userId: z.string().optional(),
    sessionId: z.string().optional(),
    variables: z.record(z.any()).optional(),
  }).optional(),
});

// Flow execution result
interface ExecutionResult {
  success: boolean;
  steps: ExecutionStep[];
  output?: {
    responses: Array<{
      type: 'text' | 'image' | 'video' | 'audio' | 'document';
      content: string;
      metadata?: any;
    }>;
    variables: Record<string, any>;
    nextActions?: string[];
  };
  error?: string;
  duration: number;
}

interface ExecutionStep {
  nodeId: string;
  nodeType: string;
  nodeLabel: string;
  status: 'success' | 'error' | 'skipped';
  input?: any;
  output?: any;
  error?: string;
  duration: number;
  timestamp: Date;
}

// Flow execution engine
class FlowExecutionEngine {
  private flows: any[] = []; // This should come from your flows storage
  private aiService: AIService;
  private googleSheetsService: GoogleSheetsService;
  private googleCalendarService: GoogleCalendarService;
  private whatsappService: any;

  constructor() {
    this.aiService = new AIService();
    this.googleSheetsService = new GoogleSheetsService();
    this.googleCalendarService = new GoogleCalendarService();
  }

  async executeFlow(
    flowId: string,
    input: { message: string; from: string; timestamp?: string },
    context: { userId?: string; sessionId?: string; variables?: Record<string, any> } = {}
  ): Promise<ExecutionResult> {
    const startTime = Date.now();
    const steps: ExecutionStep[] = [];
    const responses: any[] = [];
    const variables = { ...context.variables } || {};

    try {
      // Find the flow
      const flow = this.flows.find(f => f.id === flowId);
      if (!flow) {
        throw new Error(`Flow ${flowId} not found`);
      }

      if (flow.status !== 'active') {
        throw new Error(`Flow ${flowId} is not active`);
      }

      // Find trigger node
      const triggerNode = flow.flow.nodes.find((node: any) => node.data.type === 'trigger');
      if (!triggerNode) {
        throw new Error('No trigger node found in flow');
      }

      // Start execution from trigger
      let currentNode = triggerNode;
      let executionInput = input;

      while (currentNode) {
        const stepStart = Date.now();
        let stepResult: any = {};
        let stepStatus: 'success' | 'error' | 'skipped' = 'success';
        let stepError: string | undefined;

        try {
          stepResult = await this.executeNode(currentNode, executionInput, variables, context);
          
          // Add responses if any
          if (stepResult.responses) {
            responses.push(...stepResult.responses);
          }

          // Update variables
          if (stepResult.variables) {
            Object.assign(variables, stepResult.variables);
          }

        } catch (error) {
          stepStatus = 'error';
          stepError = error instanceof Error ? error.message : 'Unknown error';
          console.error(`Error executing node ${currentNode.id}:`, error);
        }

        // Record step
        steps.push({
          nodeId: currentNode.id,
          nodeType: currentNode.data.type,
          nodeLabel: currentNode.data.label,
          status: stepStatus,
          input: executionInput,
          output: stepResult,
          error: stepError,
          duration: Date.now() - stepStart,
          timestamp: new Date(),
        });

        // If error occurred, stop execution
        if (stepStatus === 'error') {
          break;
        }

        // Find next node
        currentNode = this.findNextNode(flow, currentNode, stepResult);

        // Clear execution input for subsequent nodes
        executionInput = undefined;
      }

      const duration = Date.now() - startTime;

      return {
        success: steps.every(step => step.status !== 'error'),
        steps,
        output: {
          responses,
          variables,
        },
        duration,
      };

    } catch (error) {
      const duration = Date.now() - startTime;
      
      return {
        success: false,
        steps,
        error: error instanceof Error ? error.message : 'Unknown error',
        duration,
      };
    }
  }

  private async executeNode(
    node: any,
    input: any,
    variables: Record<string, any>,
    context: any
  ): Promise<any> {
    const { type, config } = node.data;

    switch (type) {
      case 'trigger':
        return this.executeTrigger(node, input, variables);

      case 'condition':
        return this.executeCondition(node, input, variables);

      case 'ai-response':
        return this.executeAIResponse(node, input, variables);

      case 'send-message':
        return this.executeSendMessage(node, input, variables);

      case 'google-sheets':
        return this.executeGoogleSheets(node, input, variables);

      case 'google-calendar':
        return this.executeGoogleCalendar(node, input, variables);

      case 'api-call':
        return this.executeAPICall(node, input, variables);

      case 'human-handoff':
        return this.executeHumanHandoff(node, input, variables);

      case 'delay':
        return this.executeDelay(node, input, variables);

      case 'end':
        return this.executeEnd(node, input, variables);

      default:
        throw new Error(`Unknown node type: ${type}`);
    }
  }

  private async executeTrigger(node: any, input: any, variables: any): Promise<any> {
    const { triggerType, keywords } = node.data.config;

    if (triggerType === 'keyword_match' && keywords && input?.message) {
      const keywordList = keywords.split(',').map((k: string) => k.trim().toLowerCase());
      const messageText = input.message.toLowerCase();
      const matched = keywordList.some((keyword: string) => messageText.includes(keyword));

      if (!matched) {
        throw new Error('Trigger keywords not matched');
      }
    }

    return {
      triggered: true,
      variables: {
        'trigger.message': input?.message,
        'trigger.from': input?.from,
        'trigger.timestamp': input?.timestamp || new Date().toISOString(),
      },
    };
  }

  private async executeCondition(node: any, input: any, variables: any): Promise<any> {
    const { conditionType, value, caseSensitive } = node.data.config;
    const messageText = variables['trigger.message'] || input?.message || '';
    
    let checkText = caseSensitive ? messageText : messageText.toLowerCase();
    let compareValue = caseSensitive ? value : value.toLowerCase();
    let conditionMet = false;

    switch (conditionType) {
      case 'contains':
        conditionMet = checkText.includes(compareValue);
        break;
      case 'equals':
        conditionMet = checkText === compareValue;
        break;
      case 'not_equals':
        conditionMet = checkText !== compareValue;
        break;
      case 'starts_with':
        conditionMet = checkText.startsWith(compareValue);
        break;
      case 'ends_with':
        conditionMet = checkText.endsWith(compareValue);
        break;
      case 'regex':
        try {
          const regex = new RegExp(value, caseSensitive ? '' : 'i');
          conditionMet = regex.test(messageText);
        } catch (error) {
          throw new Error(`Invalid regex pattern: ${value}`);
        }
        break;
      default:
        throw new Error(`Unknown condition type: ${conditionType}`);
    }

    return {
      conditionMet,
      branchToTake: conditionMet ? 'true' : 'false',
    };
  }

  private async executeAIResponse(node: any, input: any, variables: any): Promise<any> {
    const { model, prompt, temperature } = node.data.config;
    const userMessage = variables['trigger.message'] || input?.message || '';

    try {
      const aiResponse = await this.aiService.generateResponse({
        model: model || 'gpt-4o',
        messages: [
          { role: 'system', content: prompt || 'You are a helpful assistant.' },
          { role: 'user', content: userMessage }
        ],
        temperature: temperature || 0.7,
      });

      return {
        responses: [{
          type: 'text',
          content: aiResponse.content,
          metadata: {
            model,
            tokensUsed: aiResponse.tokensUsed,
            cost: aiResponse.cost,
          }
        }],
        variables: {
          'ai.lastResponse': aiResponse.content,
          'ai.tokensUsed': aiResponse.tokensUsed,
        },
      };
    } catch (error) {
      throw new Error(`AI response failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async executeSendMessage(node: any, input: any, variables: any): Promise<any> {
    const { messageType, content, imageUrl, caption } = node.data.config;

    // Replace variables in content
    const processedContent = this.replaceVariables(content || '', variables);

    const response: any = {
      type: messageType || 'text',
      content: processedContent,
    };

    if (messageType === 'image' && imageUrl) {
      response.content = this.replaceVariables(imageUrl, variables);
      response.metadata = { caption: this.replaceVariables(caption || '', variables) };
    }

    return {
      responses: [response],
    };
  }

  private async executeGoogleSheets(node: any, input: any, variables: any): Promise<any> {
    const { spreadsheetId, range, action, dataMapping } = node.data.config;

    try {
      let data = {};
      
      if (dataMapping) {
        const mapping = JSON.parse(dataMapping);
        data = Object.keys(mapping).reduce((acc, key) => {
          acc[key] = this.replaceVariables(mapping[key], variables);
          return acc;
        }, {} as any);
      }

      const result = await this.googleSheetsService.executeAction({
        spreadsheetId,
        range: range || 'Sheet1!A:Z',
        action: action || 'append',
        data,
      });

      return {
        variables: {
          'sheets.lastResult': result,
          'sheets.rowsAffected': result.rowsAffected || 0,
        },
      };
    } catch (error) {
      throw new Error(`Google Sheets operation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async executeGoogleCalendar(node: any, input: any, variables: any): Promise<any> {
    const { calendarId, eventTitle, eventDescription, duration } = node.data.config;

    try {
      const event = {
        summary: this.replaceVariables(eventTitle || 'New Event', variables),
        description: this.replaceVariables(eventDescription || '', variables),
        start: {
          dateTime: new Date().toISOString(),
        },
        end: {
          dateTime: new Date(Date.now() + (duration || 60) * 60000).toISOString(),
        },
      };

      const result = await this.googleCalendarService.createEvent({
        calendarId: calendarId || 'primary',
        event,
      });

      return {
        variables: {
          'calendar.lastEventId': result.id,
          'calendar.eventLink': result.htmlLink,
        },
        responses: [{
          type: 'text',
          content: `Event created: ${event.summary}`,
          metadata: { eventId: result.id, eventLink: result.htmlLink },
        }],
      };
    } catch (error) {
      throw new Error(`Google Calendar operation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async executeAPICall(node: any, input: any, variables: any): Promise<any> {
    const { method, url, headers, body } = node.data.config;

    try {
      const processedUrl = this.replaceVariables(url || '', variables);
      const processedHeaders = headers ? JSON.parse(this.replaceVariables(headers, variables)) : {};
      const processedBody = body ? JSON.parse(this.replaceVariables(body, variables)) : undefined;

      const response = await fetch(processedUrl, {
        method: method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...processedHeaders,
        },
        body: processedBody ? JSON.stringify(processedBody) : undefined,
      });

      const responseData = await response.json();

      return {
        variables: {
          'api.lastResponse': responseData,
          'api.statusCode': response.status,
        },
      };
    } catch (error) {
      throw new Error(`API call failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async executeHumanHandoff(node: any, input: any, variables: any): Promise<any> {
    const { department, priority, message } = node.data.config;

    // In a real implementation, this would integrate with your support ticket system
    const handoffResult = {
      ticketId: `TICKET-${Date.now()}`,
      department: department || 'general',
      priority: priority || 'normal',
      assignedAt: new Date().toISOString(),
    };

    return {
      responses: [{
        type: 'text',
        content: this.replaceVariables(message || 'Transferring you to a human agent...', variables),
        metadata: handoffResult,
      }],
      variables: {
        'handoff.ticketId': handoffResult.ticketId,
        'handoff.department': handoffResult.department,
      },
    };
  }

  private async executeDelay(node: any, input: any, variables: any): Promise<any> {
    const { duration, unit } = node.data.config;
    
    let delayMs = (duration || 5) * 1000; // Default to seconds
    
    if (unit === 'minutes') {
      delayMs = (duration || 5) * 60 * 1000;
    } else if (unit === 'hours') {
      delayMs = (duration || 5) * 60 * 60 * 1000;
    }

    // In a real implementation, you'd schedule this delay properly
    await new Promise(resolve => setTimeout(resolve, Math.min(delayMs, 30000))); // Max 30 seconds for demo

    return {
      variables: {
        'delay.duration': duration,
        'delay.unit': unit,
      },
    };
  }

  private async executeEnd(node: any, input: any, variables: any): Promise<any> {
    const { endType, message } = node.data.config;

    const responses = [];
    if (message) {
      responses.push({
        type: 'text',
        content: this.replaceVariables(message, variables),
        metadata: { endType: endType || 'success' },
      });
    }

    return {
      responses,
      variables: {
        'flow.endType': endType || 'success',
        'flow.completedAt': new Date().toISOString(),
      },
    };
  }

  private findNextNode(flow: any, currentNode: any, stepResult: any): any | null {
    // Handle condition nodes with multiple outputs
    if (currentNode.data.type === 'condition' && stepResult.branchToTake) {
      const edge = flow.flow.edges.find((e: any) => 
        e.source === currentNode.id && e.sourceHandle === stepResult.branchToTake
      );
      
      if (edge) {
        return flow.flow.nodes.find((n: any) => n.id === edge.target);
      }
    }

    // Handle regular single output nodes
    const edge = flow.flow.edges.find((e: any) => e.source === currentNode.id);
    
    if (edge) {
      return flow.flow.nodes.find((n: any) => n.id === edge.target);
    }

    return null;
  }

  private replaceVariables(text: string, variables: Record<string, any>): string {
    let result = text;
    
    // Replace {{variable}} patterns
    const variablePattern = /\{\{([^}]+)\}\}/g;
    result = result.replace(variablePattern, (match, variableName) => {
      const value = variables[variableName.trim()];
      return value !== undefined ? String(value) : match;
    });

    return result;
  }
}

// Placeholder services (you'll need to implement these)
class AIService {
  async generateResponse(params: any): Promise<any> {
    // Integrate with your AI service (OpenAI, DeepSeek, etc.)
    return {
      content: `AI Response: ${params.messages[1]?.content}`,
      tokensUsed: 100,
      cost: 0.001,
    };
  }
}

class GoogleSheetsService {
  async executeAction(params: any): Promise<any> {
    // Integrate with Google Sheets API
    console.log('Google Sheets action:', params);
    return { rowsAffected: 1 };
  }
}

class GoogleCalendarService {
  async createEvent(params: any): Promise<any> {
    // Integrate with Google Calendar API
    console.log('Creating calendar event:', params);
    return {
      id: `event-${Date.now()}`,
      htmlLink: 'https://calendar.google.com/event-link',
    };
  }
}

// Routes

// POST /api/flow-execution/execute - Execute a flow
router.post('/execute', async (req, res) => {
  try {
    const validatedData = ExecuteFlowSchema.parse(req.body);
    const engine = new FlowExecutionEngine();

    const result = await engine.executeFlow(
      validatedData.flowId,
      validatedData.input,
      validatedData.context
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors,
      });
    }

    console.error('Flow execution error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Flow execution failed',
    });
  }
});

// POST /api/flow-execution/test - Test execute a flow (simulation mode)
router.post('/test', async (req, res) => {
  try {
    const { flow, input } = req.body;
    
    // Create a temporary flow for testing
    const testFlow = {
      id: 'test-flow',
      flow,
      status: 'active',
    };

    const engine = new FlowExecutionEngine();
    engine['flows'] = [testFlow]; // Inject test flow

    const result = await engine.executeFlow('test-flow', input);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Flow test execution error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Flow test execution failed',
    });
  }
});

export default router;
