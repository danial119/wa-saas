import express from 'express';
import { z } from 'zod';

const router = express.Router();

// Flow validation schema
const FlowNodeSchema = z.object({
  id: z.string(),
  type: z.string(),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  data: z.object({
    label: z.string(),
    type: z.string(),
    config: z.record(z.any()),
  }),
});

const FlowEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  sourceHandle: z.string().optional(),
  targetHandle: z.string().optional(),
});

const FlowSchema = z.object({
  nodes: z.array(FlowNodeSchema),
  edges: z.array(FlowEdgeSchema),
  viewport: z.object({
    x: z.number(),
    y: z.number(),
    zoom: z.number(),
  }).optional(),
});

const CreateFlowSchema = z.object({
  name: z.string().min(1, 'Flow name is required'),
  description: z.string().optional(),
  flow: FlowSchema,
  status: z.enum(['draft', 'active', 'inactive']).default('draft'),
  tags: z.array(z.string()).optional(),
});

const UpdateFlowSchema = CreateFlowSchema.partial();

// Temporary in-memory storage (replace with database)
interface Flow {
  id: string;
  userId: string;
  name: string;
  description?: string;
  flow: {
    nodes: any[];
    edges: any[];
    viewport?: { x: number; y: number; zoom: number };
  };
  status: 'draft' | 'active' | 'inactive';
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

const flows: Flow[] = [];
let flowIdCounter = 1;

// Helper function to get user ID from request (placeholder)
const getUserId = (req: express.Request): string => {
  // In a real app, extract from JWT token
  return req.headers['user-id'] as string || 'user-1';
};

// GET /api/flows - Get all flows for user
router.get('/', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { status, tag, search } = req.query;

    let userFlows = flows.filter(flow => flow.userId === userId);

    // Filter by status
    if (status && typeof status === 'string') {
      userFlows = userFlows.filter(flow => flow.status === status);
    }

    // Filter by tag
    if (tag && typeof tag === 'string') {
      userFlows = userFlows.filter(flow => 
        flow.tags && flow.tags.includes(tag)
      );
    }

    // Search by name or description
    if (search && typeof search === 'string') {
      const searchLower = search.toLowerCase();
      userFlows = userFlows.filter(flow => 
        flow.name.toLowerCase().includes(searchLower) ||
        (flow.description && flow.description.toLowerCase().includes(searchLower))
      );
    }

    // Sort by updatedAt desc
    userFlows.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

    res.json({
      success: true,
      data: userFlows.map(flow => ({
        id: flow.id,
        name: flow.name,
        description: flow.description,
        status: flow.status,
        tags: flow.tags,
        createdAt: flow.createdAt,
        updatedAt: flow.updatedAt,
        version: flow.version,
        nodeCount: flow.flow.nodes.length,
        edgeCount: flow.flow.edges.length,
      })),
    });
  } catch (error) {
    console.error('Error fetching flows:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch flows',
    });
  }
});

// GET /api/flows/:id - Get specific flow
router.get('/:id', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const flow = flows.find(f => f.id === id && f.userId === userId);

    if (!flow) {
      return res.status(404).json({
        success: false,
        error: 'Flow not found',
      });
    }

    res.json({
      success: true,
      data: flow,
    });
  } catch (error) {
    console.error('Error fetching flow:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch flow',
    });
  }
});

// POST /api/flows - Create new flow
router.post('/', async (req, res) => {
  try {
    const userId = getUserId(req);
    const validatedData = CreateFlowSchema.parse(req.body);

    const newFlow: Flow = {
      id: `flow-${flowIdCounter++}`,
      userId,
      name: validatedData.name,
      description: validatedData.description,
      flow: validatedData.flow,
      status: validatedData.status,
      tags: validatedData.tags || [],
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
    };

    flows.push(newFlow);

    res.status(201).json({
      success: true,
      data: newFlow,
      message: 'Flow created successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors,
      });
    }

    console.error('Error creating flow:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create flow',
    });
  }
});

// PUT /api/flows/:id - Update flow
router.put('/:id', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;
    const validatedData = UpdateFlowSchema.parse(req.body);

    const flowIndex = flows.findIndex(f => f.id === id && f.userId === userId);

    if (flowIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Flow not found',
      });
    }

    const existingFlow = flows[flowIndex];
    const updatedFlow: Flow = {
      ...existingFlow,
      ...validatedData,
      updatedAt: new Date(),
      version: existingFlow.version + 1,
    };

    flows[flowIndex] = updatedFlow;

    res.json({
      success: true,
      data: updatedFlow,
      message: 'Flow updated successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors,
      });
    }

    console.error('Error updating flow:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update flow',
    });
  }
});

// DELETE /api/flows/:id - Delete flow
router.delete('/:id', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const flowIndex = flows.findIndex(f => f.id === id && f.userId === userId);

    if (flowIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Flow not found',
      });
    }

    flows.splice(flowIndex, 1);

    res.json({
      success: true,
      message: 'Flow deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting flow:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete flow',
    });
  }
});

// POST /api/flows/:id/duplicate - Duplicate flow
router.post('/:id/duplicate', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;
    const { name } = req.body;

    const originalFlow = flows.find(f => f.id === id && f.userId === userId);

    if (!originalFlow) {
      return res.status(404).json({
        success: false,
        error: 'Flow not found',
      });
    }

    const duplicatedFlow: Flow = {
      ...originalFlow,
      id: `flow-${flowIdCounter++}`,
      name: name || `${originalFlow.name} (Copy)`,
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
    };

    flows.push(duplicatedFlow);

    res.status(201).json({
      success: true,
      data: duplicatedFlow,
      message: 'Flow duplicated successfully',
    });
  } catch (error) {
    console.error('Error duplicating flow:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to duplicate flow',
    });
  }
});

// POST /api/flows/:id/activate - Activate flow
router.post('/:id/activate', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const flowIndex = flows.findIndex(f => f.id === id && f.userId === userId);

    if (flowIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Flow not found',
      });
    }

    // Validate flow before activation
    const flow = flows[flowIndex];
    const hasStart = flow.flow.nodes.some(node => node.data.type === 'trigger');
    const hasEnd = flow.flow.nodes.some(node => node.data.type === 'end');

    if (!hasStart) {
      return res.status(400).json({
        success: false,
        error: 'Flow must have at least one trigger node',
      });
    }

    if (!hasEnd) {
      return res.status(400).json({
        success: false,
        error: 'Flow must have at least one end node',
      });
    }

    flows[flowIndex].status = 'active';
    flows[flowIndex].updatedAt = new Date();

    res.json({
      success: true,
      data: flows[flowIndex],
      message: 'Flow activated successfully',
    });
  } catch (error) {
    console.error('Error activating flow:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to activate flow',
    });
  }
});

// POST /api/flows/:id/deactivate - Deactivate flow
router.post('/:id/deactivate', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const flowIndex = flows.findIndex(f => f.id === id && f.userId === userId);

    if (flowIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Flow not found',
      });
    }

    flows[flowIndex].status = 'inactive';
    flows[flowIndex].updatedAt = new Date();

    res.json({
      success: true,
      data: flows[flowIndex],
      message: 'Flow deactivated successfully',
    });
  } catch (error) {
    console.error('Error deactivating flow:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to deactivate flow',
    });
  }
});

export default router;
