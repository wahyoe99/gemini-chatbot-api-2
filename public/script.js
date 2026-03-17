const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Menyimpan riwayat percakapan agar bot memahami konteks
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Tambahkan pesan user ke riwayat percakapan
  conversationHistory.push({ role: 'user', text: userMessage });

  appendMessage('user', userMessage);
  input.value = '';

  // Show a thinking message and store the element
  const botMessageElement = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation: conversationHistory })
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    if (data && data.result) {
      // Render hasil kembalian (markdown) menjadi HTML
      botMessageElement.innerHTML = marked.parse(data.result);
      // Simpan respons bot ke riwayat percakapan ('model' adalah role yang diharapkan Gemini)
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      botMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error:', error);
    botMessageElement.textContent = 'Failed to get response from server.';
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  
  // Jika pengirimnya bot, ubah teks markdown menjadi HTML (termasuk tabel)
  if (sender === 'bot') {
    msg.innerHTML = marked.parse(text);
  } else {
    msg.textContent = text; // Untuk input user, gunakan text biasa (aman dari injeksi HTML)
  }
  
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Return the created element
}
