import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { ChatMessage, ChatService } from '../../../core/services/chat.service';

@Component({
  selector: 'app-ai-chatbox',
  standalone: true,
  imports: [CommonModule, FormsModule, NzButtonModule, NzIconModule, NzInputModule, NzSpinModule],
  template: `
    <div class="ai-chatbox-wrapper">
      @if (isOpen()) {
        <div class="chat-window">
          <div class="chat-header">
            <div class="chat-header-info">
              <span nz-icon nzType="robot" nzTheme="outline" class="bot-icon"></span>
              <div>
                <div class="chat-title">Trợ lý AI Nha Khoa</div>
                <div class="chat-subtitle">Giải đáp dịch vụ, lịch hẹn & lộ trình</div>
              </div>
            </div>
            <button nz-button nzType="text" nzSize="small" class="close-btn" (click)="toggleChat()">
              <span nz-icon nzType="close"></span>
            </button>
          </div>

          <div class="chat-messages" #messagesContainer>
            @for (msg of messages(); track $index) {
              <div class="message-row" [class.user-row]="msg.role === 'user'" [class.bot-row]="msg.role === 'assistant'">
                <div class="message-bubble">
                  {{ msg.content }}
                </div>
              </div>
            }

            @if (messages().length === 1 && !isSending()) {
              <div class="quick-prompts">
                @for (prompt of quickPrompts; track prompt) {
                  <button type="button" class="quick-chip" (click)="sendQuickPrompt(prompt)">
                    {{ prompt }}
                  </button>
                }
              </div>
            }

            @if (isSending()) {
              <div class="message-row bot-row">
                <div class="message-bubble typing-bubble">
                  <nz-spin nzSimple nzSize="small"></nz-spin>
                  <span>Đang trả lời...</span>
                </div>
              </div>
            }
          </div>

          <div class="chat-input-bar">
            <input
              nz-input
              [(ngModel)]="inputMessage"
              (keydown.enter)="sendMessage()"
              placeholder="Hỏi về dịch vụ, lịch hẹn, lộ trình..."
              [disabled]="isSending()"
            />
            <button
              nz-button
              nzType="primary"
              (click)="sendMessage()"
              [nzLoading]="isSending()"
              [disabled]="!inputMessage.trim()"
            >
              <span nz-icon nzType="send"></span>
            </button>
          </div>
        </div>
      }

      <button
        type="button"
        class="chat-fab"
        (click)="toggleChat()"
        [title]="isOpen() ? 'Đóng trợ lý AI' : 'Hỏi trợ lý AI'"
      >
        <span nz-icon [nzType]="isOpen() ? 'close' : 'message'" nzTheme="outline"></span>
        @if (!isOpen()) {
          <span class="fab-label">Trợ lý AI</span>
        }
      </button>
    </div>
  `,
  styles: [`
    .ai-chatbox-wrapper {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 12px;
    }

    .chat-fab {
      height: 48px;
      padding: 0 18px;
      border-radius: 999px;
      border: none;
      background: linear-gradient(135deg, #0284c7, #0e7490);
      color: #ffffff;
      font-weight: 600;
      font-size: 14px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(2, 132, 199, 0.35);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .chat-fab:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 28px rgba(2, 132, 199, 0.45);
    }

    .chat-window {
      width: 370px;
      max-width: calc(100vw - 32px);
      height: 500px;
      max-height: calc(100vh - 110px);
      background: #ffffff;
      border-radius: 16px;
      box-shadow: 0 16px 40px rgba(15, 23, 42, 0.2);
      border: 1px solid #e2e8f0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .chat-header {
      background: linear-gradient(135deg, #0284c7, #0e7490);
      color: #ffffff;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .chat-header-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .bot-icon {
      font-size: 22px;
    }

    .chat-title {
      font-weight: 700;
      font-size: 14px;
      line-height: 1.2;
    }

    .chat-subtitle {
      font-size: 11px;
      opacity: 0.9;
    }

    .close-btn {
      color: #ffffff;
    }

    .chat-messages {
      flex: 1;
      padding: 14px;
      overflow-y: auto;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .message-row {
      display: flex;
    }

    .user-row {
      justify-content: flex-end;
    }

    .bot-row {
      justify-content: flex-start;
    }

    .message-bubble {
      max-width: 82%;
      padding: 9px 13px;
      border-radius: 12px;
      font-size: 13px;
      line-height: 1.45;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .user-row .message-bubble {
      background: #0284c7;
      color: #ffffff;
      border-bottom-right-radius: 4px;
    }

    .bot-row .message-bubble {
      background: #ffffff;
      color: #1e293b;
      border: 1px solid #e2e8f0;
      border-bottom-left-radius: 4px;
    }

    .typing-bubble {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #64748b;
    }

    .quick-prompts {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 4px;
    }

    .quick-chip {
      border: 1px solid #bae6fd;
      background: #f0f9ff;
      color: #0369a1;
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 12px;
      cursor: pointer;
      transition: background 0.15s ease;
    }

    .quick-chip:hover {
      background: #e0f2fe;
    }

    .chat-input-bar {
      padding: 10px 12px;
      background: #ffffff;
      border-top: 1px solid #e2e8f0;
      display: flex;
      gap: 8px;
      align-items: center;
    }
  `]
})
export class AiChatboxComponent {
  @ViewChild('messagesContainer') private messagesContainer?: ElementRef<HTMLDivElement>;
  private readonly chatService = inject(ChatService);

  readonly isOpen = signal<boolean>(false);
  readonly isSending = signal<boolean>(false);
  readonly messages = signal<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Xin chào! Tôi là Trợ lý AI của Nha Khoa An Tâm. Bạn cần hỏi về bảng giá dịch vụ, bác sĩ, lịch hẹn hay lộ trình điều trị của mình?'
    }
  ]);

  readonly quickPrompts = [
    'Bảng giá dịch vụ nha khoa',
    'Lịch hẹn của tôi',
    'Lộ trình điều trị hiện tại',
    'Cách xuất hóa đơn PDF'
  ];

  inputMessage = '';

  toggleChat(): void {
    this.isOpen.update(v => !v);
    if (this.isOpen()) {
      this.scrollToBottom();
    }
  }

  sendQuickPrompt(prompt: string): void {
    this.inputMessage = prompt;
    this.sendMessage();
  }

  sendMessage(): void {
    const text = this.inputMessage.trim();
    if (!text || this.isSending()) {
      return;
    }

    const history = this.messages().slice(1);
    this.messages.update(list => [...list, { role: 'user', content: text }]);
    this.inputMessage = '';
    this.isSending.set(true);
    this.scrollToBottom();

    this.chatService.sendMessage({ message: text, history }).subscribe({
      next: res => {
        const reply = res.data?.reply || 'Xin lỗi, hiện tại tôi chưa có câu trả lời phù hợp.';
        this.messages.update(list => [...list, { role: 'assistant', content: reply }]);
        this.isSending.set(false);
        this.scrollToBottom();
      },
      error: err => {
        const msg = err.error?.message || 'Không thể kết nối Trợ lý AI lúc này. Vui lòng thử lại sau.';
        this.messages.update(list => [...list, { role: 'assistant', content: msg }]);
        this.isSending.set(false);
        this.scrollToBottom();
      }
    });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const el = this.messagesContainer?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }, 50);
  }
}

