export interface StageAutomation {
  enabled: boolean;
  actionType: 'template' | 'text';
  templateId?: string;
  templateName?: string;
  messageText?: string;
  wabaPhoneNumberId?: string;
}

export interface KanbanFunnel {
  _id: string;
  name: string;
  description?: string;
  userId: string;
  funnelType: 'contact' | 'form_submission' | 'agent' | 'ecommerce_product';
  stages: KanbanStage[];
  createdAt: string;
  updatedAt: string;
}

export interface KanbanStage {
  _id?: string;
  name: string;
  color: string;
  order?: number;
  totalDealValue?: number;
  automation?: StageAutomation;
  stageType?: 'regular' | 'won' | 'lost';
  items?: any[];
}

export interface PipelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<KanbanFunnel>) => Promise<void>;
  funnel?: KanbanFunnel | null;
  isLoading?: boolean;
}

export interface StageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { _id?: string; name: string; color: string; automation?: StageAutomation }) => Promise<void>;
  stage?: Partial<KanbanStage> | null;
  isLoading?: boolean;
}

export interface ItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    priority: string;
    isArchived: boolean;
    dealValue?: number;
    currency?: string;
    dueDate?: string | null;
    assignedTo?: string | null;
    note?: string;
    status?: 'active' | 'won' | 'lost';
    lostReason?: string;
    lostNotes?: string;
  }) => void;
  item: {
    _id: string;
    title: string;
    subtitle?: string;
    label?: string;
    priority?: string;
    isArchived?: boolean;
    dealValue?: number;
    currency?: string;
    dueDate?: string | null;
    assignedTo?: any;
    notes?: any[];
    status?: 'active' | 'won' | 'lost';
    lostReason?: string;
    lostNotes?: string;
    wonAt?: string;
    lostAt?: string;
  } | null;
  isLoading?: boolean;
}

export interface LostReasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string, notes?: string) => Promise<void>;
  leadTitle?: string;
  isLoading?: boolean;
}

export interface FunnelAnalytics {
  totalDeals: number;
  totalPipelineValue: number;
  activeCount: number;
  activeValue: number;
  wonCount: number;
  wonValue: number;
  lostCount: number;
  lostValue: number;
  winRate: number;
  lossRate: number;
  avgDealSize: number;
  stageMetrics: Array<{
    stageId: string;
    name: string;
    color: string;
    order: number;
    dealCount: number;
    totalValue: number;
    conversionRate: number;
  }>;
  lostReasons: Array<{
    reason: string;
    count: number;
    percentage: number;
  }>;
}

export interface PipelineManageProps {
  id: string;
}
