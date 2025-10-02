import SockJS from 'sockjs-client';
import { Client, IMessage } from '@stomp/stompjs';
import { Message } from '../types/Message';

class WebSocketService {
  private stompClient: Client | null = null;

  connect() {
    const socket = new SockJS(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/ws-chat`);

    this.stompClient = new Client({
      webSocketFactory: () => socket,
      debug: (str) => console.log(str),
      reconnectDelay: 5000,
      onConnect: () => {
        console.log('✅ WebSocket connecté');
        // Tu peux abonner ici si tu veux
      },
      onStompError: (frame) => {
        console.error('❌ STOMP error:', frame.headers['message']);
        console.error('Details:', frame.body);
      },
    });

    this.stompClient.activate(); // 👉 Lance la connexion WebSocket
  }

  subscribeToDiscussion(discussionId: number, onMessageReceived: (message: Message) => void) {
    if (!this.stompClient || !this.stompClient.connected) return;

    this.stompClient.subscribe(`/topic/discussion/${discussionId}`, (message: IMessage) => {
      const body = JSON.parse(message.body);
      onMessageReceived(body);
    });
  }

  sendMessage(discussionId: number, message: Partial<Message>) {
    if (!this.stompClient || !this.stompClient.connected) {
      console.warn("WebSocket non connecté");
      return;
    }

    this.stompClient.publish({
      destination: `/app/chat/send`,
      body: JSON.stringify({
        discussionId: discussionId,
        contenu: message.contenu,
        expediteurId: message.expediteur?.id
      })
    });
  }

  disconnect() {
    if (this.stompClient) {
      this.stompClient.deactivate(); // 👉 remplace disconnect()
      console.log("🛑 WebSocket déconnecté");
    }
  }
}

export default new WebSocketService();
