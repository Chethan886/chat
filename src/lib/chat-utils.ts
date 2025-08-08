import React from 'react';
// Utility functions for chat functionality
export class ChatUtils {
  /**
   * Format timestamp to readable format
   */
  static formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);

    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const amPm = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12 || 12;

    return `${day}-${month}-${year}, ${hours}:${minutes} ${amPm}`;
  }

  /**
   * Calculate time difference from now
   */
  static calcTimeDiff(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 24) {
      return `${hours}h`;
    } else {
      return `${days}d`;
    }
  }

  /**
   * Get user initials from name
   */
  static getInitials(name: string | undefined): string {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  /**
   * Get display name from user object
   */
  static getDisplayName(user: { username?: string; name?: string }): string {
    return user.username || user.name || 'Unknown User';
  }

  /**
   * Parse Facebook reply text with mentions
   */
  static parseReplyText(text: string, comments: any[]): React.ReactNode {
    const regex = /@\[(\d+)\]/;
    const match = text.match(regex);
    
    if (match) {
      const [fullMatch, userId] = match;
      const userName = comments.find(c => c.from.id === userId)?.from.name || userId;
      
      return [
        React.createElement(
          'span',
          { className: 'bg-blue-100 text-blue-800 font-semibold', key: 'mention' },
          `${userName} `
        ),
        text.replace(fullMatch, '')
      ];
    }
    return text;
  }

  /**
   * Extract messages and comments from social data
   */
  static extractMessagesAndComments(data: any): any[] {
    if (!data || !data.posts) return [];

    return data.posts.flatMap((post: any) => {
      const postMessages = post.message ? [{
        id: post.id,
        message: post.message,
        created_time: post.created_time,
        type: 'post'
      }] : [];

      const comments = Array.isArray(post.comments)
        ? post.comments
        : post.comments?.data || [];

      const commentMessages = comments.flatMap((comment: any) => {
        const commentObj = {
          id: comment.id,
          message: comment.message,
          created_time: comment.created_time,
          type: 'comment'
        };

        const replies = Array.isArray(comment.comments)
          ? comment.comments
          : comment.comments?.data || [];

        const replyMessages = replies.map((reply: any) => ({
          id: reply.id,
          message: reply.message,
          created_time: reply.created_time,
          type: 'reply'
        }));

        return [commentObj, ...replyMessages];
      });

      return [...postMessages, ...commentMessages];
    });
  }

  /**
   * Validate file upload for attachments
   */
  static validateFileUpload(file: File): { valid: boolean; error?: string } {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ['image/', 'video/'];

    if (file.size > maxSize) {
      return { valid: false, error: 'File size must be less than 10MB' };
    }

    if (!allowedTypes.some(type => file.type.startsWith(type))) {
      return { valid: false, error: 'Only images and videos are allowed' };
    }

    return { valid: true };
  }

  /**
   * Process thread messages for display
   */
  static processThreadMessages(threads: any[], currentUserId: string): any[] {
    return threads
      ?.filter((thread) => thread?.messages?.data)
      ?.map((thread) => ({
        ...thread,
        messages: {
          ...thread.messages,
          data: thread.messages.data
            .filter((message: any) => message && message.from && message.to)
            .map((message: any) => ({
              ...message,
              sender:
                message.from.id === currentUserId
                  ? 'You'
                  : message.from.id === message.to.data[0]?.id
                    ? this.getDisplayName(message.to.data[0])
                    : this.getDisplayName(message.from),
            }))
            .sort((a: any, b: any) => 
              new Date(b.created_time).getTime() - new Date(a.created_time).getTime()
            ),
        },
      })) || [];
  }
}
