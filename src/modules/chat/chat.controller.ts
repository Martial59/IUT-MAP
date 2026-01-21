import { Controller, Get, Post, Body } from '@nestjs/common';

@Controller('chat')
export class ChatController {
  
  private messages: any[] = [
    { id: 1, user: 'System', message: 'Bienvenue sur IUT Map!', time: '12:00' },
    { id: 2, user: 'Admin', message: 'Bonjour, comment puis-je vous aider?', time: '12:05' },
  ];

  @Get('messages')
  async getMessages() {
    return {
      success: true,
      messages: this.messages,
      note: 'Chat simulé - À implémenter avec WebSockets'
    };
  }

  @Post('send')
  async sendMessage(@Body() messageData: any) {
    const newMessage = {
      id: this.messages.length + 1,
      user: messageData.user || 'Utilisateur',
      message: messageData.message,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };
    
    this.messages.push(newMessage);
    
    return {
      success: true,
      message: 'Message envoyé (simulation)',
      data: newMessage
    };
  }
}