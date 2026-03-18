import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for merging Tailwind classes with clsx.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Email validation regex.
 */
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/**
 * Clean and validate email list.
 */
export function cleanEmailList(rawList: string[]): string[] {
  const unique = Array.from(new Set(rawList.map(e => e.trim().toLowerCase())));
  return unique.filter(email => EMAIL_REGEX.test(email));
}

/**
 * Professional Email Template Generator.
 */
export function generateEmailHtml(content: string, options: {
  subject: string;
  headerColor?: string;
  footerText?: string;
  socialLinks?: { platform: string; url: string }[];
}) {
  const { subject, headerColor = '#4f46e5', footerText = '© 2026 Nexus Marketing Suite. All rights reserved.', socialLinks = [] } = options;

  const socialHtml = socialLinks.map(link => `
    <a href="${link.url}" style="color: #6b7280; text-decoration: none; margin: 0 10px; font-size: 14px;">${link.platform}</a>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1f2937; margin: 0; padding: 0; background-color: #f9fafb; }
        .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
        .header { background-color: ${headerColor}; padding: 32px; text-align: center; color: #ffffff; }
        .content { padding: 40px; }
        .footer { padding: 32px; text-align: center; background-color: #f3f4f6; color: #6b7280; font-size: 12px; }
        .button { display: inline-block; padding: 12px 24px; background-color: ${headerColor}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; margin-top: 24px; }
        h1 { margin: 0; font-size: 24px; font-weight: 700; }
        p { margin-bottom: 16px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${subject}</h1>
        </div>
        <div class="content">
          ${content}
        </div>
        <div class="footer">
          <div style="margin-bottom: 16px;">
            ${socialHtml}
          </div>
          <p>${footerText}</p>
          <p>You received this email because you are subscribed to our marketing updates. <a href="#" style="color: #6b7280;">Unsubscribe</a></p>
        </div>
      </div>
    </body>
    </html>
  `;
}
