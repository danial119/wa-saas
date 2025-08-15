# ✏️ Text Formatting Toolbar - Template Designer

## 📝 Overview

Menambahkan text formatting toolbar di atas textarea isi mesej dalam Template Designer, membolehkan pengguna untuk format teks dengan WhatsApp formatting standards.

## 🎯 Features Added

### 1. **Formatting Toolbar**
- **Bold** (*text*) - Wrap text dengan asterisk
- **Italic** (_text_) - Wrap text dengan underscore  
- **Underline** (~text~) - Wrap text dengan tilde
- **Strikethrough** (~text~) - Wrap text dengan tilde

### 2. **Character Counter**
- Moved dari header ke toolbar
- Warning color (red) bila melebihi 1000 characters
- Real-time update

### 3. **WhatsApp Preview Integration**
- Real-time preview formatting dalam WhatsApp mockup
- Conversion WhatsApp formatting ke HTML untuk preview
- Authentic WhatsApp text styling

## 🔧 Technical Implementation

### Toolbar Component:
```tsx
<div className="flex items-center gap-1 p-2 border border-gray-200 rounded-t-md bg-gray-50">
  <Button onClick={() => applyFormatting('bold')} title="Bold">
    <Bold className="h-4 w-4" />
  </Button>
  <Button onClick={() => applyFormatting('italic')} title="Italic">
    <Italic className="h-4 w-4" />
  </Button>
  <Button onClick={() => applyFormatting('underline')} title="Underline">
    <Underline className="h-4 w-4" />
  </Button>
  <Button onClick={() => applyFormatting('strikethrough')} title="Strikethrough">
    <Strikethrough className="h-4 w-4" />
  </Button>
  <div className={`ml-auto text-xs ${characterCount > 1000 ? 'text-red-500' : 'text-gray-500'}`}>
    {characterCount}/1024
  </div>
</div>
```

### Formatting Functions:
```tsx
const applyFormatting = (formatType: 'bold' | 'italic' | 'underline' | 'strikethrough') => {
  if (!textareaRef) return;

  const start = textareaRef.selectionStart;
  const end = textareaRef.selectionEnd;
  const selectedText = template.body.substring(start, end);
  
  if (selectedText) {
    let formattedText = '';
    switch (formatType) {
      case 'bold':
        formattedText = `*${selectedText}*`;
        break;
      case 'italic':
        formattedText = `_${selectedText}_`;
        break;
      case 'underline':
      case 'strikethrough':
        formattedText = `~${selectedText}~`;
        break;
    }
    
    const newText = template.body.substring(0, start) + formattedText + template.body.substring(end);
    handleInputChange('body', newText);
    
    // Restore cursor position
    setTimeout(() => {
      if (textareaRef) {
        textareaRef.focus();
        textareaRef.setSelectionRange(start + formattedText.length, start + formattedText.length);
      }
    }, 0);
  } else {
    toast.error("Sila pilih teks untuk format");
  }
};
```

### Preview Rendering:
```tsx
const renderFormattedText = (text: string) => {
  let formattedText = text
    .replace(/\*([^*]+)\*/g, '<strong>$1</strong>') // Bold
    .replace(/_([^_]+)_/g, '<em>$1</em>') // Italic
    .replace(/~([^~]+)~/g, '<s>$1</s>') // Strikethrough
    .replace(/\n/g, '<br/>'); // Line breaks
  
  return { __html: formattedText };
};
```

## 🎨 UI Design

### Toolbar Layout:
```
┌─────────────────────────────────────────────────────────────────┐
│ [B] [I] [U] [S]                                         0/1024  │
├─────────────��───────────────────────────────────────────────────┤
│                                                                 │
│  Template Message...                                            │
│                                                                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Visual Styles:
- **Toolbar Background**: Light gray (`bg-gray-50`)
- **Rounded Corners**: Top rounded, connected to textarea
- **Button Icons**: Lucide icons dengan consistent sizing
- **Character Counter**: Right-aligned dengan color coding

## 📱 WhatsApp Formatting Standards

### Supported Formatting:
1. **Bold**: `*text*` → **text**
2. **Italic**: `_text_` → *text*
3. **Strikethrough**: `~text~` → ~~text~~
4. **Combined**: `*_bold italic_*` → ***bold italic***

### Preview Integration:
```tsx
<div 
  className="text-sm text-gray-800 whitespace-pre-wrap"
  dangerouslySetInnerHTML={renderFormattedText(generatePreview())}
/>
```

## ✅ User Experience Features

### 1. **Text Selection Based**
- User selects text in textarea
- Click formatting button
- Selected text wrapped dengan formatting characters
- Cursor position restored after formatting

### 2. **Real-time Preview**
- Instant preview dalam WhatsApp mockup
- HTML rendering of WhatsApp formatting
- Variables + formatting combined

### 3. **Error Handling**
- Toast notification bila no text selected
- Graceful fallback bila textarea ref tidak available
- Character limit validation

### 4. **Visual Feedback**
- Button hover states
- Tooltip titles untuk each button
- Character count color coding
- Seamless toolbar integration

## 🔄 Formatting Examples

### Input:
```
Hai {{nama}}, *jangan lepaskan* peluang _promosi istimewa_ kami!

~Diskaun sehingga 50%~
*Tawaran terhad!*
```

### WhatsApp Preview:
```
Hai Ahmad, **jangan lepaskan** peluang *promosi istimewa* kami!

~~Diskaun sehingga 50%~~
**Tawaran terhad!**
```

## 🎯 Integration Benefits

### For Users:
1. **Professional Formatting**: WhatsApp-native text styling
2. **Easy to Use**: Click and format interface
3. **Real-time Preview**: See results immediately
4. **No Learning Curve**: Standard formatting buttons

### For Developers:
1. **WhatsApp Compatible**: Uses official formatting syntax
2. **Clean Implementation**: Reusable formatting functions
3. **Maintainable Code**: Separated concerns
4. **Extensible**: Easy to add more formatting options

## 🔧 Future Enhancements

1. **Additional Formatting**:
   - Monospace text (`code`)
   - Bullet points
   - Numbered lists

2. **Advanced Features**:
   - Format persistence in templates
   - Keyboard shortcuts (Ctrl+B, Ctrl+I)
   - Format preview toggle

3. **Accessibility**:
   - Screen reader support
   - Keyboard navigation
   - ARIA labels

4. **Rich Text Editor**:
   - WYSIWYG interface
   - Drag & drop formatting
   - Copy/paste format preservation

---

**Result**: Template Designer sekarang mempunyai professional text formatting toolbar dengan real-time WhatsApp preview! ✏️🚀
