import io from 'socket.io-client';

const SOCKET_URL = 'https://masonshop.in'; // Replace with your server URL

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  connect(userId) {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    console.log('Connecting socket for user:', userId);

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      query: { userId },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: this.maxReconnectAttempts,
      timeout: 10000,
    });

    this.setupEventListeners();
  }

  setupEventListeners() {
    this.socket.on('connect', () => {
      console.log('✅ Socket connected:', this.socket.id);
      this.isConnected = true;
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
      }
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('Socket reconnected after', attemptNumber, 'attempts');
      this.isConnected = true;
    });
  }

  disconnect() {
    if (this.socket) {
      console.log('Disconnecting socket');
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Join a specific chat room
  joinChat(chatRoomId) {
    if (!this.socket) {
      console.error('Socket not connected');
      return;
    }
    
    console.log('Joining chat room:', chatRoomId);
    this.socket.emit('join_chat', { chatRoomId });
  }

  // Leave a chat room
  leaveChat(chatRoomId) {
    if (!this.socket) return;
    
    console.log('Leaving chat room:', chatRoomId);
    this.socket.emit('leave_chat', { chatRoomId });
  }

  // Join user's personal room for notifications
  joinUserRoom(userId) {
    if (!this.socket) return;
    
    console.log('Joining user room:', userId);
    this.socket.emit('join_user_room', { userId });
  }

  // Send message
  sendMessage(data) {
    if (!this.socket || !this.isConnected) {
      console.error('Socket not connected, cannot send message');
      return false;
    }
    
    console.log('Sending message:', data);
    this.socket.emit('send_message', data);
    return true;
  }

  // Listen for incoming messages
  onMessage(callback) {
    if (!this.socket) return;
    this.socket.on('receive_message', callback);
  }

  // Send typing indicator
  sendTyping(chatRoomId, isTyping) {
    if (!this.socket || !this.isConnected) return;
    
    this.socket.emit('typing', { chatRoomId, isTyping });
  }

  // Listen for typing indicator
  onTyping(callback) {
    if (!this.socket) return;
    this.socket.on('user_typing', callback);
  }

  // Listen for chat list updates
  onChatListUpdate(callback) {
    if (!this.socket) return;
    this.socket.on('chat_list_update', callback);
  }

  // Listen for new chat created
  onNewChat(callback) {
    if (!this.socket) return;
    this.socket.on('new_chat', callback);
  }

  // Listen for message status updates (delivered, read)
  onMessageStatus(callback) {
    if (!this.socket) return;
    this.socket.on('message_status', callback);
  }

  // Send message delivered status
  sendMessageDelivered(messageId, chatRoomId) {
    if (!this.socket || !this.isConnected) return;
    
    this.socket.emit('message_delivered', { messageId, chatRoomId });
  }

  // Send message read status
  sendMessageRead(messageId, chatRoomId) {
    if (!this.socket || !this.isConnected) return;
    
    this.socket.emit('message_read', { messageId, chatRoomId });
  }

  // Remove specific event listener
  removeListener(event) {
    if (this.socket) {
      this.socket.off(event);
    }
  }

  // Remove all event listeners
  removeAllListeners() {
    if (this.socket) {
      console.log('Removing all socket listeners');
      this.socket.removeAllListeners();
    }
  }

  // Check connection status
  isSocketConnected() {
    return this.socket?.connected || false;
  }

  // Get socket ID
  getSocketId() {
    return this.socket?.id || null;
  }

  // Manually reconnect
  reconnect() {
    if (this.socket) {
      console.log('Manually reconnecting socket');
      this.socket.connect();
    }
  }
}

export default new SocketService();