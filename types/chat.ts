export interface ChatMessage {
  id: number;
  createdAt: string;
  content: string;
  receiverID: number;
  senderID: number;
}
