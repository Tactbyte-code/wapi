
const mongoose = require('mongoose');

async function seed() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
  console.log('Connected to wapi DB');

  const AiModel = mongoose.model('AIModel', new mongoose.Schema({}, { strict: false }), 'aimodels');
  
  const defaultCapabilities = {
    translate: true,
    summarize: true,
    improve: true,
    formalize: true,
    casualize: true,
    reply_suggestion: true
  };

  const modelsToSeed = [
    {
      display_name: 'OpenAI GPT-4o Mini',
      provider: 'openai',
      model_id: 'gpt-4o-mini',
      api_endpoint: 'https://api.openai.com/v1/chat/completions',
      is_default: true,
      status: 'active',
      capabilities: defaultCapabilities,
      config: {
        max_tokens: 2048,
        temperature: 0.7,
        top_p: 1
      },
      headers_template: {
        'Authorization': 'Bearer YOUR_OPENAI_API_KEY',
        'Content-Type': 'application/json'
      },
      description: 'Ultra-fast and cost-effective multimodal model by OpenAI. Recommended for high-volume automated replies and quick translations.'
    },
    {
      display_name: 'OpenAI o3-mini',
      provider: 'openai',
      model_id: 'o3-mini',
      api_endpoint: 'https://api.openai.com/v1/chat/completions',
      is_default: false,
      status: 'active',
      capabilities: defaultCapabilities,
      config: {
        max_tokens: 4096,
        temperature: 1
      },
      headers_template: {
        'Authorization': 'Bearer YOUR_OPENAI_API_KEY',
        'Content-Type': 'application/json'
      },
      description: 'Latest high-speed reasoning model by OpenAI tailored for complex decision trees, mathematics, and coding queries.'
    },
    {
      display_name: 'Google Gemini 2.0 Flash',
      provider: 'google',
      model_id: 'gemini-2.0-flash',
      api_endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
      is_default: false,
      status: 'active',
      capabilities: defaultCapabilities,
      config: {
        max_tokens: 2048,
        temperature: 0.7,
        top_p: 0.95
      },
      headers_template: {
        'x-goog-api-key': 'YOUR_GEMINI_API_KEY',
        'Content-Type': 'application/json'
      },
      description: 'Next-generation multimodal model from Google with near-instant response latency and high precision.'
    },
    {
      display_name: 'Anthropic Claude 3.5 Sonnet',
      provider: 'anthropic',
      model_id: 'claude-3-5-sonnet-20241022',
      api_endpoint: 'https://api.anthropic.com/v1/messages',
      is_default: false,
      status: 'active',
      capabilities: defaultCapabilities,
      config: {
        max_tokens: 4096,
        temperature: 0.7
      },
      headers_template: {
        'x-api-key': 'YOUR_ANTHROPIC_API_KEY',
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      },
      description: 'Industry-leading intelligence from Anthropic. Exceptional natural conversational tone, empathy, and code intelligence.'
    },
    {
      display_name: 'Anthropic Claude 3.5 Haiku',
      provider: 'anthropic',
      model_id: 'claude-3-5-haiku-20241022',
      api_endpoint: 'https://api.anthropic.com/v1/messages',
      is_default: false,
      status: 'active',
      capabilities: defaultCapabilities,
      config: {
        max_tokens: 2048,
        temperature: 0.7
      },
      headers_template: {
        'x-api-key': 'YOUR_ANTHROPIC_API_KEY',
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      },
      description: 'Lightning-fast, cost-effective model from Anthropic for instant customer interactions.'
    },
    {
      display_name: 'Groq Llama 3.3 70B',
      provider: 'groq',
      model_id: 'llama-3.3-70b-versatile',
      api_endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      is_default: false,
      status: 'active',
      capabilities: defaultCapabilities,
      config: {
        max_tokens: 2048,
        temperature: 0.7
      },
      headers_template: {
        'Authorization': 'Bearer YOUR_GROQ_API_KEY',
        'Content-Type': 'application/json'
      },
      description: 'Blazing-fast inference via Groq LPU chips. Meta Llama 3.3 70B delivers GPT-4 class open-source capabilities with sub-second speeds.'
    },
    {
      display_name: 'DeepSeek R1 (via Groq)',
      provider: 'groq',
      model_id: 'deepseek-r1-distill-llama-70b',
      api_endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      is_default: false,
      status: 'active',
      capabilities: defaultCapabilities,
      config: {
        max_tokens: 2048,
        temperature: 0.6
      },
      headers_template: {
        'Authorization': 'Bearer YOUR_GROQ_API_KEY',
        'Content-Type': 'application/json'
      },
      description: 'State-of-the-art reasoning model distilled from DeepSeek-R1, hosted on Groq ultra-fast infrastructure.'
    },
    {
      display_name: 'Mistral Large',
      provider: 'mistral',
      model_id: 'mistral-large-latest',
      api_endpoint: 'https://api.mistral.ai/v1/chat/completions',
      is_default: false,
      status: 'active',
      capabilities: defaultCapabilities,
      config: {
        max_tokens: 2048,
        temperature: 0.7
      },
      headers_template: {
        'Authorization': 'Bearer YOUR_MISTRAL_API_KEY',
        'Content-Type': 'application/json'
      },
      description: 'Top-tier European multimodal model from Mistral AI with robust multilingual support.'
    }
  ];

  for (const m of modelsToSeed) {
    const modelName = m.name || `${m.provider}-${m.model_id}`;
    const existing = await AiModel.findOne({
      $or: [{ model_id: m.model_id }, { name: modelName }],
      deleted_at: null
    });
    if (!existing) {
      await AiModel.create({
        name: modelName,
        ...m,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null
      });
      console.log('Created model in wapi:', m.display_name);
    } else {
      console.log('Model already exists in wapi:', m.display_name);
    }
  }

  const allModels = await AiModel.find({ deleted_at: null }).toArray?.() || await AiModel.find({ deleted_at: null });
  console.log('Total models in wapi aimodels now:', allModels.length);
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});

