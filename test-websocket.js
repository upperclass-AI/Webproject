// test-websocket.js
const testWebSocket = async () => {
  console.log('Testing WebSocket connection...');
  
  // Get user ID from localStorage
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userId = user.id || 'test-user-123';
  
  console.log('User ID:', userId);
  
  // Test WebSocket connection
  const ws = new WebSocket(`ws://localhost:8000/ws/ai/${userId}/`);
  
  ws.onopen = () => {
    console.log('✅ WebSocket connected successfully');
    
    // Send a ping
    ws.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
    
    // Send a test message
    ws.send(JSON.stringify({
      type: 'user_message',
      data: { message: 'Test message from frontend' }
    }));
  };
  
  ws.onmessage = (event) => {
    console.log('📩 WebSocket message received:', event.data);
  };
  
  ws.onerror = (error) => {
    console.error('❌ WebSocket error:', error);
  };
  
  ws.onclose = (event) => {
    console.log('🔌 WebSocket closed:', event.code, event.reason);
  };
  
  // Close after 5 seconds
  setTimeout(() => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.close(1000, 'Test complete');
    }
  }, 5000);
};

// Run test
testWebSocket();