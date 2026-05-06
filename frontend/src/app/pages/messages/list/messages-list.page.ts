import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Conversation } from '../../../models/message.model';

@Component({
  selector: 'app-messages-list',
  templateUrl: './messages-list.page.html',
  styleUrls: ['./messages-list.page.scss'],
  standalone: false,
})
export class MessagesListPage implements OnInit {
  conversations: Conversation[] = [];
  isLoading: boolean = true;

  constructor(
    private api: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadConversations();
  }

  ionViewWillEnter() {
    this.loadConversations();
  }

  loadConversations() {
    this.isLoading = true;
    this.api.get<{ conversations: Conversation[] }>('/conversations').subscribe({
      next: (response) => {
        this.conversations = response.conversations || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  openChat(otherUserId: string | undefined) {
    if (otherUserId) {
      window.location.href = '/messages/' + otherUserId;
    }
  }

  /** Navigate to freelancers list to find someone to message */
  startNewConversation() {
    const role = this.authService.getUserRole();
    if (role === 'freelancer') {
      window.location.href = '/offers';
    } else {
      window.location.href = '/freelancers';
    }
  }

  doRefresh(event: any) {
    this.loadConversations();
    setTimeout(() => event.target.complete(), 1000);
  }
}
