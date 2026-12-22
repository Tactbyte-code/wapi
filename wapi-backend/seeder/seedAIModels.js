import { AIModel, User } from '../models/index.js';

async function seedAIModels() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@admin.com';
    const admin = await User.findOne({ email: adminEmail });
    const adminId = admin ? admin._id : null;

    const aiModels = [
      {
        name: 'openai-gpt-4.1',
        display_name: 'OpenAI GPT-4.1',
        provider: 'openai',
        model_id: 'gpt-4.1',
        api_endpoint: 'https://api.openai.com/v1/chat/completions',
        request_format: 'openai',
        status: 'active',
        description: 'OpenAI flagship model for complex reasoning and instruction following.',
        created_by: adminId
      },
      {
        name: 'openai-gpt-4.1-mini',
        display_name: 'OpenAI GPT-4.1 Mini',
        provider: 'openai',
        model_id: 'gpt-4.1-mini',
        api_endpoint: 'https://api.openai.com/v1/chat/completions',
        request_format: 'openai',
        status: 'active',
        description: 'Fast, cost-efficient OpenAI model.',
        created_by: adminId
      },
      {
        name: 'google-gemini-3.6-flash',
        display_name: 'Google Gemini 3.6 Flash',
        provider: 'google',
        model_id: 'gemini-3.6-flash',
        api_endpoint: 'https://generativelanguage.googleapis.com/v1beta',
        request_format: 'google',
        status: 'active',
        description: 'Google fast multimodal Gemini 3.6 Flash model.',
        created_by: adminId
      },
      {
        name: 'google-gemini-3.5-flash-lite',
        display_name: 'Google Gemini 3.5 Flash-Lite',
        provider: 'google',
        model_id: 'gemini-3.5-flash-lite',
        api_endpoint: 'https://generativelanguage.googleapis.com/v1beta',
        request_format: 'google',
        status: 'active',
        description: 'Ultra-low-latency Google Gemini Flash-Lite model.',
        created_by: adminId
      },
      {
        name: 'anthropic-claude-sonnet-4-6',
        display_name: 'Anthropic Claude Sonnet 4.6',
        provider: 'anthropic',
        model_id: 'claude-sonnet-4-6',
        api_endpoint: 'https://api.anthropic.com/v1/messages',
        request_format: 'anthropic',
        status: 'active',
        description: 'Anthropic Claude Sonnet 4.6 model.',
        created_by: adminId
      },
      {
        name: 'deepseek-chat',
        display_name: 'DeepSeek Chat',
        provider: 'deepseek',
        model_id: 'deepseek-chat',
        api_endpoint: 'https://api.deepseek.com/chat/completions',
        request_format: 'openai',
        status: 'active',
        description: 'DeepSeek chat model.',
        created_by: adminId
      }
    ];

    for (const modelData of aiModels) {
      await AIModel.findOneAndUpdate(
        { name: modelData.name },
        { $setOnInsert: modelData },
        { upsert: true, returnDocument: 'after' }
      );
    }

    console.log('AI models seeded successfully!');
  } catch (error) {
    console.error('Error seeding AI models:', error);
    throw error;
  }
}

export default seedAIModels;
