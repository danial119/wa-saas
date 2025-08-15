# 🤖 DeepSeek AI Integration Guide

## Overview

WasapObot sekarang menyokong DeepSeek AI models sebagai alternatif kepada OpenAI untuk chatbot responses. DeepSeek menawarkan model yang powerful dan cost-effective untuk WhatsApp automation.

## 🔑 Getting DeepSeek API Key

### 1. Daftar DeepSeek Account
- Pergi ke: https://platform.deepseek.com
- Daftar akaun baru atau log masuk
- Verify email anda

### 2. Dapatkan API Key
- Navigate ke Dashboard → API Keys
- Click "Create new secret key"
- Salin API key (bermula dengan `sk-`)
- Simpan dengan selamat

### 3. Tambah ke Environment Variables
```bash
# Tambah dalam .env file
DEEPSEEK_API_KEY=sk-your-deepseek-api-key-here
```

## 🚀 Available DeepSeek Models

### 1. DeepSeek Chat
- **Model ID**: `deepseek-chat`
- **Kegunaan**: General conversation dan reasoning
- **Context Length**: 64,000 tokens
- **Kelebihan**: Advanced reasoning, multilingual support
- **Best for**: Customer service, general queries

### 2. DeepSeek Coder
- **Model ID**: `deepseek-coder`
- **Kegunaan**: Programming dan technical support
- **Context Length**: 64,000 tokens
- **Kelebihan**: Code generation, debugging, technical explanations
- **Best for**: IT support, technical documentation

## ⚙️ Configuration

### Dalam WasapObot Dashboard:
1. Pergi ke **Chatbot Settings**
2. Bahagian **AI Configuration**
3. Pilih **DeepSeek Chat** atau **DeepSeek Coder** dari dropdown
4. Set temperature (0.1-1.0):
   - `0.1-0.3`: Consistent, factual responses
   - `0.4-0.7`: Balanced creativity
   - `0.8-1.0`: Creative, varied responses

### Advanced Settings:
```javascript
// Example configuration
{
  model: "deepseek-chat",
  temperature: 0.6,
  maxTokens: 2000,
  contextLength: 12,
  systemPrompt: "Anda adalah assistant untuk perniagaan Malaysia..."
}
```

## 💰 Pricing & Benefits

### DeepSeek Advantages:
- **Cost Effective**: Lower cost per token vs OpenAI
- **High Performance**: Competitive dengan GPT-4
- **Multilingual**: Strong Bahasa Malaysia support
- **Code Specialization**: Excellent untuk technical support
- **Large Context**: 64K tokens context window

### Pricing (Approximate):
- **DeepSeek Chat**: ~$0.14 per 1M tokens
- **DeepSeek Coder**: ~$0.14 per 1M tokens
- **Comparison**: ~10x cheaper than GPT-4

## 🔧 API Integration

### Backend Configuration:
```javascript
// DeepSeek API endpoint
const DEEPSEEK_API_BASE = "https://api.deepseek.com/v1";

// Model configuration
const models = {
  "deepseek-chat": {
    endpoint: "/chat/completions",
    maxTokens: 64000,
    costPer1kTokens: 0.00014,
    provider: "DeepSeek"
  },
  "deepseek-coder": {
    endpoint: "/chat/completions", 
    maxTokens: 64000,
    costPer1kTokens: 0.00014,
    provider: "DeepSeek"
  }
};
```

### Request Format:
```javascript
const response = await fetch(`${DEEPSEEK_API_BASE}/chat/completions`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: "deepseek-chat",
    messages: [
      {
        role: "system",
        content: "Anda adalah AI assistant untuk WhatsApp business..."
      },
      {
        role: "user", 
        content: userMessage
      }
    ],
    temperature: 0.6,
    max_tokens: 2000
  })
});
```

## 🇲🇾 Malaysian Business Use Cases

### 1. Customer Service
```javascript
{
  model: "deepseek-chat",
  systemPrompt: `
  Anda adalah customer service representative untuk syarikat Malaysia.
  Jawab dalam Bahasa Malaysia yang sopan dan professional.
  Bantu pelanggan dengan pertanyaan produk, pesanan, dan aduan.
  `
}
```

### 2. E-commerce Support
```javascript
{
  model: "deepseek-chat", 
  systemPrompt: `
  Anda membantu pelanggan online shop Malaysia.
  Provide maklumat produk, check order status, dan shipping info.
  Gunakan Bahasa Malaysia casual tapi professional.
  `
}
```

### 3. Technical Support
```javascript
{
  model: "deepseek-coder",
  systemPrompt: `
  Anda adalah IT support untuk syarikat Malaysia.
  Bantu troubleshoot masalah teknikal, explain solutions dalam Bahasa Malaysia.
  Provide code examples dan step-by-step instructions.
  `
}
```

## 🔄 Migration dari OpenAI

### Steps untuk Switch:
1. **Backup current settings**
2. **Add DEEPSEEK_API_KEY** ke environment
3. **Test dengan DeepSeek models** dalam Bot Tester
4. **Compare response quality** dengan current model
5. **Switch model** dalam AI Settings
6. **Monitor performance** dan user satisfaction

### Performance Comparison:
```javascript
// A/B Testing setup
const testConfig = {
  models: [
    { id: "gpt-4o-mini", provider: "OpenAI" },
    { id: "deepseek-chat", provider: "DeepSeek" }
  ],
  metrics: [
    "response_time",
    "user_satisfaction", 
    "cost_per_conversation",
    "accuracy_score"
  ]
};
```

## 🛠 Troubleshooting

### Common Issues:

1. **Invalid API Key**
   ```bash
   Error: 401 Unauthorized
   Solution: Check DEEPSEEK_API_KEY dalam .env file
   ```

2. **Rate Limiting**
   ```bash
   Error: 429 Too Many Requests
   Solution: Implement rate limiting atau upgrade plan
   ```

3. **Model Not Found**
   ```bash
   Error: Model 'deepseek-chat' not found
   Solution: Verify model name spelling
   ```

### Debug Commands:
```bash
# Test API connection
curl -X POST "https://api.deepseek.com/v1/chat/completions" \
  -H "Authorization: Bearer $DEEPSEEK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "deepseek-chat",
    "messages": [{"role": "user", "content": "Hello"}],
    "max_tokens": 100
  }'
```

## 📊 Monitoring & Analytics

### Track DeepSeek Usage:
- **Token consumption** per conversation
- **Response time** metrics
- **Cost analysis** vs OpenAI
- **User satisfaction** ratings
- **Error rates** dan troubleshooting

### Analytics Dashboard:
```javascript
// DeepSeek specific metrics
const deepseekMetrics = {
  totalTokens: 125000,
  totalCost: 17.50, // MYR
  averageResponseTime: 1.2, // seconds
  satisfactionScore: 4.6, // /5.0
  errorRate: 0.02 // 2%
};
```

## 🚀 Best Practices

### 1. Model Selection
- **DeepSeek Chat**: General customer service
- **DeepSeek Coder**: Technical support, IT helpdesk

### 2. Prompt Engineering
- Use clear, specific instructions dalam Bahasa Malaysia
- Include business context dan tone guidelines
- Test different temperature settings

### 3. Cost Optimization
- Monitor token usage per conversation
- Implement conversation length limits
- Use appropriate models untuk different use cases

### 4. Performance Monitoring
- Track response times
- Monitor error rates
- A/B testing dengan OpenAI models

## 🔗 Resources

- **DeepSeek Platform**: https://platform.deepseek.com
- **API Documentation**: https://platform.deepseek.com/api-docs
- **Model Pricing**: https://platform.deepseek.com/pricing
- **Community Support**: https://github.com/deepseek-ai

## 📞 Support

Untuk support DeepSeek integration dalam WasapObot:
- Check **Bot Tester** untuk test responses
- Monitor **Analytics** untuk performance metrics
- Contact support jika ada issues dengan API integration

---

**Note**: DeepSeek models provide excellent performance untuk Malaysian businesses dengan cost yang lebih rendah. Test thoroughly sebelum full migration dari OpenAI models.
