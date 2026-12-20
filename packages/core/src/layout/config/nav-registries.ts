/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import type { TFunction } from 'i18next'

/**
 * Lightweight navigation-only mirrors of the system-settings section
 * registries.
 *
 * The full registries (with section content builders) live in the
 * `system-settings` feature and are resolved at build time by the host
 * application. The core package only needs the *navigation shape* of each
 * section so the nested sidebar view can render the drill-in menu.
 */

type SectionNavItem = {
  title: string
  url: string
  badge?: string
}

function makeNavItems(
  basePath: string,
  sections: { id: string; titleKey: string }[]
) {
  return (t: TFunction, badges?: Record<string, string | undefined>): SectionNavItem[] =>
    sections.map((section) => ({
      title: t(section.titleKey),
      url: `${basePath}/${section.id}`,
      badge: badges?.[section.id],
    }))
}

const SITE_SECTIONS = [
  { id: 'system-info', titleKey: 'System Information' },
  { id: 'notice', titleKey: 'System Notice' },
  { id: 'header-navigation', titleKey: 'Header navigation' },
  { id: 'sidebar-modules', titleKey: 'Sidebar modules' },
]

const AUTH_SECTIONS = [
  { id: 'basic-auth', titleKey: 'Basic Authentication' },
  { id: 'oauth', titleKey: 'OAuth Integrations' },
  { id: 'passkey', titleKey: 'Passkey Authentication' },
  { id: 'bot-protection', titleKey: 'Bot Protection' },
  { id: 'custom-oauth', titleKey: 'Custom OAuth' },
]

const BILLING_SECTIONS = [
  { id: 'quota', titleKey: 'Quota Settings' },
  { id: 'currency', titleKey: 'Currency & Display' },
  { id: 'model-pricing', titleKey: 'Model Pricing' },
  { id: 'group-pricing', titleKey: 'Group Pricing' },
  { id: 'payment', titleKey: 'Payment Gateway' },
]

const MODELS_SECTIONS = [
  { id: 'global', titleKey: 'Global Model Configuration' },
  { id: 'gemini', titleKey: 'Gemini' },
  { id: 'claude', titleKey: 'Claude' },
  { id: 'grok', titleKey: 'Grok' },
  { id: 'model-deployment', titleKey: 'Model Deployment' },
]

const OPERATIONS_SECTIONS = [
  { id: 'behavior', titleKey: 'System Behavior' },
  { id: 'alerts', titleKey: 'Model performance metrics' },
  { id: 'email', titleKey: 'Email & Notifications' },
  { id: 'notify-catalog', titleKey: 'Notification Events' },
  { id: 'worker', titleKey: 'Worker Proxy' },
  { id: 'logs', titleKey: 'Log Maintenance' },
  { id: 'performance', titleKey: 'Performance' },
  { id: 'update-checker', titleKey: 'System maintenance' },
]

const REQUEST_POLICIES_SECTIONS = [
  { id: 'guard', titleKey: 'Violation Guard' },
  { id: 'realname', titleKey: 'Real-name authentication' },
  { id: 'routing', titleKey: 'Sessions and retries' },
  { id: 'dispatch', titleKey: 'Channel dispatch' },
  { id: 'health', titleKey: 'Channel health' },
]

const SECURITY_SECTIONS = [
  { id: 'rate-limit', titleKey: 'Rate Limiting' },
  { id: 'ssrf', titleKey: 'SSRF Protection' },
  { id: 'token-limits', titleKey: 'Token Limits' },
]

const CONTENT_SECTIONS = [
  { id: 'dashboard', titleKey: 'Data Dashboard' },
  { id: 'announcements', titleKey: 'Announcements' },
  { id: 'api-info', titleKey: 'API Addresses' },
  { id: 'faq', titleKey: 'FAQ' },
  { id: 'uptime-kuma', titleKey: 'Uptime Kuma' },
  { id: 'chat', titleKey: 'Chat Presets' },
  { id: 'drawing', titleKey: 'Drawing' },
]

export const getSiteSectionNavItems = makeNavItems(
  '/system-settings/site',
  SITE_SECTIONS
)

export const getAuthSectionNavItems = makeNavItems(
  '/system-settings/auth',
  AUTH_SECTIONS
)

export const getBillingSectionNavItems = makeNavItems(
  '/system-settings/billing',
  BILLING_SECTIONS
)

export const getModelsSectionNavItems = makeNavItems(
  '/system-settings/models',
  MODELS_SECTIONS
)

export const getPolicySectionNavItems = makeNavItems(
  '/system-settings/request-policies',
  REQUEST_POLICIES_SECTIONS
)

export const getSecuritySectionNavItems = makeNavItems(
  '/system-settings/security',
  SECURITY_SECTIONS
)

export const getContentSectionNavItems = makeNavItems(
  '/system-settings/content',
  CONTENT_SECTIONS
)

export const getOperationsSectionNavItems = makeNavItems(
  '/system-settings/operations',
  OPERATIONS_SECTIONS
)
