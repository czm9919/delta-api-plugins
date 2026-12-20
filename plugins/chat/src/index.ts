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
/* hc77 plugin entry — chat domain */
export { ChatRouteComponent } from './routes/chat-$chat-id'
export { Chat2LinkPage } from './routes/chat2link-page'
export { fetchActiveChatKey, useActiveChatKey } from './hooks/use-active-chat-key'
export { useChatPresets } from './hooks/use-chat-presets'
export {
  chatLinkRequiresApiKey,
  detectChatLinkType,
  getFirstActiveKey,
  parseChatConfig,
  resolveChatUrl,
} from './lib/chat-links'
export type {
  ActiveApiKey,
  ChatLinkType,
  ChatPreset,
  RawChatConfig,
  ResolveChatUrlParams,
} from './lib/chat-links'
export { sendToFluent } from './lib/send-to-fluent'
