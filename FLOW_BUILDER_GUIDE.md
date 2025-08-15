# 🚀 MYBott WhatsApp Flow Builder - Sistem Automation Visual

## 📋 Pengenalan

Flow Builder adalah sistem drag-and-drop visual untuk membina automation WhatsApp yang kompleks tanpa perlu coding. Sistem ini membolehkan anda mencipta chatbot flows yang boleh:

- ✅ Membalas mesej secara automatik
- ✅ Menggunakan AI (GPT-4, DeepSeek) untuk jawapan pintar
- ✅ Simpan data ke Google Sheets
- ✅ Cipta acara di Google Calendar
- ✅ Panggil API luaran
- ✅ Alih kepada ejen manusia
- ✅ Dan banyak lagi!

## 🏗 Arkitek Sistem

### Frontend Components
```
client/
├── pages/FlowBuilder.tsx                    # Main flow builder page
├── components/flowbuilder/
│   ├── FlowNodeSidebar.tsx                 # Sidebar with draggable nodes
│   ├── FlowNodeNew.tsx                     # Custom node components
│   ├── BlockDetailsModal.tsx               # Node configuration modal
│   └── FlowTester.tsx                      # Flow testing interface
└── lib/flow-api.ts                         # API client for flows
```

### Backend Services
```
server/
├── routes/
│   ├── flows.ts                            # Flow CRUD operations
│   └── flow-execution.ts                   # Flow execution engine
└── services/
    ├── google-sheets.ts                    # Google Sheets integration
    └── google-calendar.ts                  # Google Calendar integration
```

## 🎨 Jenis Node yang Tersedia

### 1. **Trigger Node** 🚀
- **Fungsi**: Memulakan flow automation
- **Jenis**:
  - Message Received: Bila mesej diterima
  - Keyword Match: Bila mesej mengandungi kata kunci tertentu
  - Scheduled: Pada masa yang dijadualkan

### 2. **Condition Node** 🔀
- **Fungsi**: Membuat keputusan berdasarkan logik
- **Jenis Kondisi**:
  - Contains: Mengandungi teks
  - Equals: Sama dengan
  - Starts With: Bermula dengan
  - Ends With: Berakhir dengan
  - Regex: Pattern regex

### 3. **AI Response Node** 🤖
- **Fungsi**: Menggunakan AI untuk balas mesej
- **Model yang Disokong**:
  - GPT-4o
  - GPT-4o Mini  
  - Claude 3 Opus
  - DeepSeek Chat

### 4. **Send Message Node** 📤
- **Fungsi**: Hantar mesej kepada pengguna
- **Jenis Mesej**:
  - Text
  - Image
  - Video
  - Audio
  - Document

### 5. **Google Sheets Node** 📊
- **Fungsi**: Simpan/baca data dari Google Spreadsheet
- **Operasi**:
  - Append: Tambah baris baru
  - Update: Kemaskini baris sedia ada
  - Read: Baca data

### 6. **Google Calendar Node** 📅
- **Fungsi**: Cipta acara di Google Calendar
- **Features**:
  - Set event title dan description
  - Tetapkan masa mula dan tamat
  - Tambah attendees
  - Set reminders

### 7. **API Call Node** 🌐
- **Fungsi**: Panggil API luaran
- **HTTP Methods**: GET, POST, PUT, PATCH, DELETE
- **Support**: Custom headers dan request body

### 8. **Human Handoff Node** 👥
- **Fungsi**: Alih kepada ejen manusia
- **Features**:
  - Pilih department
  - Set priority level
  - Custom handoff message

### 9. **Delay Node** ⏱️
- **Fungsi**: Tunggu masa tertentu sebelum sambung
- **Unit**: Seconds, Minutes, Hours

### 10. **End Node** 🏁
- **Fungsi**: Tamatkan flow automation
- **Jenis**: Success, Error, Timeout

## 🛠 Cara Penggunaan

### 1. Akses Flow Builder

1. Login ke dashboard MYBott
2. Navigasi ke **Flow Builder** dari sidebar
3. Klik **Create New Flow** atau pilih template

### 2. Membina Flow

#### **Langkah 1: Drag & Drop Nodes**
1. Dari sidebar kiri, drag node yang diperlukan ke kanvas
2. Setiap flow mesti ada **Trigger Node** dan **End Node**
3. Sambungkan node dengan menarik dari output port ke input port

#### **Langkah 2: Konfigurasi Nodes**
1. Double-click pada node untuk buka configuration modal
2. Isi semua field yang diperlukan
3. Test configuration jika perlu

#### **Langkah 3: Test Flow**
1. Klik butang **Test Flow**
2. Masukkan sample message
3. Lihat hasil execution step by step

#### **Langkah 4: Save & Activate**
1. Klik **Save** untuk simpan flow
2. Klik **Activate** untuk aktifkan automation

### 3. Contoh Flow: Lead Capture

```
[Trigger: "interested"] 
    ↓
[Send: "What's your name?"] 
    ↓
[Google Sheets: Save lead data] 
    ↓
[Send: "Thank you! We'll contact you soon."] 
    ↓
[End Flow]
```

## 🔧 Setup Integrasi

### Google Sheets Setup

1. **Create Service Account**:
   ```bash
   # 1. Go to Google Cloud Console
   # 2. Create new project atau pilih existing
   # 3. Enable Google Sheets API
   # 4. Create Service Account
   # 5. Download JSON credentials
   ```

2. **Environment Variables**:
   ```bash
   GOOGLE_SHEETS_CREDENTIALS={"type":"service_account",...}
   ```

3. **Share Spreadsheet**:
   - Share spreadsheet dengan service account email
   - Berikan edit permission

### Google Calendar Setup

1. **Enable Calendar API**:
   ```bash
   # 1. Di Google Cloud Console
   # 2. Enable Google Calendar API  
   # 3. Guna service account yang sama
   ```

2. **Environment Variables**:
   ```bash
   GOOGLE_CALENDAR_CREDENTIALS={"type":"service_account",...}
   ```

## 📊 Flow Execution

### Execution Process

1. **Trigger Detection**: Sistem detect trigger condition
2. **Flow Navigation**: Ikut connection dari node ke node
3. **Node Execution**: Jalankan logic untuk setiap node
4. **Variable Management**: Simpan dan guna variable sepanjang flow
5. **Response Generation**: Hantar response kepada user

### Variable System

Flow menyokong dynamic variables yang boleh digunakan di mana-mana:

```javascript
// Built-in variables
{{trigger.message}}     // Original user message
{{trigger.from}}        // User phone number
{{trigger.timestamp}}   // Message timestamp

// Custom variables
{{user.name}}          // Set by previous nodes
{{ai.lastResponse}}    // Last AI response
{{sheets.lastResult}}  // Last sheets operation result
```

### Error Handling

- **Node Failures**: Jika node gagal, flow akan berhenti
- **Retry Logic**: Certain operations ada automatic retry
- **Fallback Paths**: Boleh setup alternative paths untuk error cases

## 🧪 Testing & Debugging

### Flow Tester

1. **Interactive Testing**:
   - Test flow dalam simulated environment
   - Lihat step-by-step execution
   - Debug issues sebelum activate

2. **Test Messages**:
   ```
   "interested"           # Trigger keyword match
   "My name is John"      # Test AI processing
   "help"                 # Test condition branching
   ```

### Debug Information

- **Execution Steps**: Detailed log setiap step
- **Variable Values**: Current state semua variables
- **Error Messages**: Clear error descriptions
- **Performance Metrics**: Execution time untuk optimization

## 🔒 Security & Permissions

### API Keys Management
- Guna environment variables untuk sensitive data
- Never hard-code credentials dalam flow config
- Rotate API keys regularly

### User Permissions
- Flow hanya boleh diakses oleh owner
- Admin boleh view/edit semua flows
- API access controls

## 📈 Performance Optimization

### Best Practices

1. **Minimize API Calls**: Batch operations where possible
2. **Cache Responses**: Store frequently accessed data
3. **Optimize Conditions**: Put most common conditions first
4. **Limit Flow Complexity**: Break complex flows into smaller ones

### Monitoring

- **Execution Metrics**: Track success rates dan performance
- **Error Rates**: Monitor node failure rates
- **Usage Analytics**: Understand popular flow paths

## 🚀 Advanced Features

### Custom API Integration

```javascript
// Example API call configuration
{
  "method": "POST",
  "url": "https://api.example.com/webhook",
  "headers": {
    "Authorization": "Bearer {{api.token}}",
    "Content-Type": "application/json"
  },
  "body": {
    "user": "{{user.name}}",
    "message": "{{trigger.message}}",
    "timestamp": "{{trigger.timestamp}}"
  }
}
```

### Google Sheets Data Mapping

```javascript
// Data mapping for sheets operations
{
  "Name": "{{user.name}}",
  "Phone": "{{trigger.from}}",
  "Message": "{{trigger.message}}",
  "Date": "{{timestamp}}",
  "Status": "New Lead"
}
```

### AI Prompt Engineering

```javascript
// Effective AI prompts
{
  "model": "gpt-4o",
  "prompt": "You are a professional customer service representative for a Malaysian business. Respond to the customer's question in a helpful and friendly manner. Always greet in Bahasa Malaysia if appropriate. Customer question: {{trigger.message}}",
  "temperature": 0.7
}
```

## 🐛 Troubleshooting

### Common Issues

1. **Flow Not Triggering**:
   - Check trigger configuration
   - Verify keyword matching
   - Ensure flow is activated

2. **Google Sheets Errors**:
   - Verify service account permissions
   - Check spreadsheet ID
   - Ensure proper range format

3. **AI Response Issues**:
   - Check API key validity
   - Verify model availability
   - Review prompt configuration

4. **Node Connection Problems**:
   - Ensure proper source/target connections
   - Check for circular references
   - Verify condition outputs

### Error Codes

```
FLOW_001: Flow not found
FLOW_002: Invalid node configuration
FLOW_003: Execution timeout
API_001: Invalid API credentials
SHEETS_001: Spreadsheet access denied
AI_001: Model not available
```

## 📚 Sample Use Cases

### 1. Customer Support Automation
```
Trigger → AI Response → Human Handoff → End
```

### 2. Lead Generation
```
Trigger → Collect Info → Save to Sheets → Schedule Follow-up → End
```

### 3. Order Processing
```
Trigger → Validate Order → Process Payment → Send Confirmation → End
```

### 4. Appointment Booking
```
Trigger → Check Availability → Create Calendar Event → Send Details → End
```

## 🔄 Migration & Updates

### Flow Versioning
- Setiap update cipta version baru
- Boleh rollback ke version sebelumnya
- Change history tracking

### Backup & Restore
- Auto backup setiap save
- Manual export/import capabilities
- Cross-environment migration support

## 📞 Support & Resources

### Getting Help

1. **Documentation**: Comprehensive guides dan tutorials
2. **Community**: Join MYBott community forum  
3. **Support Ticket**: 24/7 technical support
4. **Video Tutorials**: Step-by-step video guides

### Resources

- **Template Library**: Pre-built flow templates
- **Best Practices Guide**: Optimization tips
- **API Documentation**: Complete API reference
- **Changelog**: Latest updates dan features

---

## 🎯 Kesimpulan

MYBott Flow Builder memberikan kuasa kepada perniagaan untuk membina WhatsApp automation yang sophisticated tanpa perlu technical expertise. Dengan drag-and-drop interface, AI integration, dan powerful third-party connections, anda boleh create customer experiences yang truly engaging.

**Mula bina flow automation anda hari ini dan revolutionize customer interaction experience!** 🚀

---

*Dokumentasi ini akan dikemaskini secara berkala. Untuk versi terkini, rujuk ke dashboard MYBott anda.*
