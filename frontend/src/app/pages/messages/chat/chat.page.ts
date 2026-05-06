import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Message } from '../../../models/message.model';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  standalone: false,
})
export class ChatPage implements OnInit, OnDestroy {
  @ViewChild('messageContainer') messageContainer!: ElementRef;

  messages: Message[] = [];
  newMessage: string = '';
  otherUserId: string = '';
  otherUserName: string = '';
  isLoading: boolean = true;
  isSending: boolean = false;
  private pollTimer: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.otherUserId = this.route.snapshot.paramMap.get('id') || '';
    this.loadOtherUser();
    this.loadMessages();
    this.startPolling();
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  ionViewDidEnter() {
    this.startPolling();
  }

  ionViewWillLeave() {
    this.stopPolling();
  }

  private startPolling() {
    if (this.pollTimer) return;
    this.pollTimer = setInterval(() => {
      this.pollNewMessages();
    }, 3000);
  }

  private stopPolling() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private pollNewMessages() {
    if (!this.otherUserId) return;
    this.api.get<{ messages: Message[] }>(`/messages/${this.otherUserId}`).subscribe({
      next: (response) => {
        const newMsgs = response.messages || [];
        if (newMsgs.length !== this.messages.length) {
          this.messages = newMsgs;
          setTimeout(() => this.scrollToBottom(), 100);
        }
        // Mark incoming messages as read
        const currentUserId = this.authService.getUserId();
        const unread = newMsgs.filter(m => m.sender_id !== currentUserId && !m.read);
        if (unread.length > 0) {
          this.markMessagesRead(unread);
        }
      },
      error: () => {}
    });
  }

  private markMessagesRead(messages: Message[]) {
    messages.forEach(m => {
      this.api.put(`/messages/${m._id}/read`, {}).subscribe({ error: () => {} });
    });
  }

  loadOtherUser() {
    if (!this.otherUserId) return;
    this.api.get<{ user: any }>('/auth/profile/' + this.otherUserId).subscribe({
      next: (res) => {
        this.otherUserName = res.user?.full_name || 'User';
      },
      error: () => {
        this.otherUserName = 'User';
      }
    });
  }

  loadMessages() {
    if (!this.otherUserId) return;

    this.isLoading = true;
    this.api.get<{ messages: Message[] }>(`/messages/${this.otherUserId}`).subscribe({
      next: (response) => {
        this.messages = response.messages || [];
        this.isLoading = false;
        setTimeout(() => this.scrollToBottom(), 100);
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  sendMessage() {
    if (!this.newMessage.trim() || this.isSending) return;

    this.isSending = true;
    this.api.post<{ message: Message }>('/messages', {
      receiver_id: this.otherUserId,
      content: this.newMessage.trim()
    }).subscribe({
      next: (response) => {
        this.messages.push(response.message);
        this.newMessage = '';
        this.isSending = false;
        setTimeout(() => this.scrollToBottom(), 100);
      },
      error: () => {
        this.isSending = false;
      }
    });
  }

  onInputChange() {
    // Force change detection for the send button disabled state
  }

  scrollToBottom() {
    if (this.messageContainer?.nativeElement) {
      const element = this.messageContainer.nativeElement;
      setTimeout(() => {
        element.scrollTop = element.scrollHeight;
      }, 50);
    }
  }

  isOwnMessage(senderId: string): boolean {
    return this.authService.getUserId() === senderId;
  }
}
