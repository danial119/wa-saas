# 🎨 WhatsApp Template Designer Guide

## 📍 Cara Mengakses Template Designer

Template Designer boleh diakses melalui beberapa cara:

### 1. Melalui Dashboard Utama
- Login ke system
- Dalam "Tindakan Pantas", klik butang **"Template Designer"**

### 2. Melalui Sidebar Navigation 
- Klik **"Template Designer"** di sidebar kiri

### 3. Melalui URL Langsung
Semua URL berikut akan membawa anda ke Template Designer:
- `/dashboard/template-designer` (URL utama)
- `/TemplateDesigner` (akan auto-redirect)
- `/template-designer` (akan auto-redirect)
- `/dashboard/TemplateDesigner` (akan auto-redirect)
- `/templatedesigner` (akan auto-redirect)

## 🔧 Cara Menggunakan Template Designer

### 1. Buat Template Baru
1. Masukkan **Nama Template** (contoh: `promosi_raya_2024`)
2. Pilih **Kategori** (Utility, Marketing, Authentication, Alert, Notification)
3. Pilih **Bahasa** (Bahasa Malaysia, English, Chinese, Tamil)
4. Pilih **Jenis Media** untuk header (None, Text, Image, Video, Document)

### 2. Tulis Mesej
1. Masukkan isi mesej dalam field **Body**
2. Gunakan variables seperti `{{nama}}`, `{{telefon}}`, `{{tarikh}}`
3. Klik **"Add Variable"** untuk lihat senarai variables yang tersedia
4. Tambah **Footer** jika diperlukan (maksimum 60 aksara)

### 3. Tambah Butang (Optional)
1. Klik **"Tambah Butang"** (maksimum 3 butang)
2. Pilih jenis: Quick Reply, URL, atau Phone Number
3. Masukkan teks butang dan maklumat tambahan jika perlu

### 4. Preview Real-time
- Lihat preview WhatsApp di sebelah kanan
- Preview akan berubah secara real-time mengikut input anda
- Variables akan digantikan dengan contoh data

### 5. Simpan Template
- **"Simpan sebagai Draf"** - Template belum dipublish
- **"Simpan & Terbitkan"** - Template siap digunakan

## 📝 Variables Yang Tersedia

| Variable | Contoh | Kegunaan |
|----------|--------|----------|
| `{{nama}}` atau `{{name}}` | Ahmad | Nama contact |
| `{{telefon}}` atau `{{phone}}` | +60123456789 | Nombor telefon |
| `{{tarikh}}` atau `{{date}}` | 15/01/2024 | Tarikh semasa |
| `{{masa}}` atau `{{time}}` | 14:30 | Masa semasa |
| `{{syarikat}}` atau `{{company}}` | ABC Sdn Bhd | Nama syarikat |

## 🎯 Sample Templates

Template Designer menyediakan 3 sample templates:
1. **Promosi Raya** - Template marketing untuk promosi
2. **Reminder Pembayaran** - Template utility untuk reminder
3. **Welcome Message** - Template selamat datang untuk customer baru

## 📤 Export JSON

Template boleh di-export dalam format JSON:
```json
{
  "template_name": "promosi_raya",
  "category": "marketing",
  "language": "ms",
  "broadcast_title": "image",
  "body": "🌙 Selamat Hari Raya {{nama}}!...",
  "footer": "Terima kasih - Tim Marketing",
  "buttons": [...],
  "variables": ["nama", "tarikh"]
}
```

## 🔧 Tips Penggunaan

1. **Character Limit**: Body mesej maksimum 1024 aksara
2. **Button Limit**: Maksimum 3 butang per template
3. **Footer**: Maksimum 60 aksara untuk footer
4. **Variables**: Auto-detected dari teks yang anda tulis
5. **Preview**: Selalu check preview sebelum simpan

## 🐛 Troubleshooting

### Template tidak boleh disimpan
- Pastikan nama template dan body telah diisi
- Check character limit untuk body dan footer

### Variables tidak kelihatan dalam preview
- Pastikan variables ditulis dengan format `{{variable_name}}`
- Check ejaan variables dengan teliti

### 404 Error saat akses
- Pastikan anda sudah login
- Akses melalui URL: `/dashboard/template-designer`
- Clear browser cache jika perlu

---

💡 **Nota**: Template Designer menggunakan real-time preview untuk memudahkan anda melihat hasil akhir sebelum publish!
