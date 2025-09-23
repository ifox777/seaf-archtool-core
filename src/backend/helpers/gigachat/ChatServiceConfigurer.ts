/*
  Copyright (C) 2025 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

          http://www.apache.org/licenses/LICENSE-2.0

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      Alexander Romashin, Sber

  Contributors:
      Alexander Romashin, Sber - 2025
*/

import {ChatService} from '@global/gigachat/ChatService';
import {gigachatOptions} from './GigachatOptionsHelper';
import {ChatServiceImpl} from '@global/gigachat/ChatServiceImpl';
import {LocalSessionStorageImpl} from '@global/gigachat/session/LocalSessionStorageImpl';
import {RedisSessionStorageImpl} from '@global/gigachat/session/RedisSessionStorageImpl';
import {ReactChatAgent} from '@global/gigachat/agent/ReactChatAgent';
import {PredefinedChatAgent} from '@global/gigachat/agent/PredefinedChatAgent';
import {predefinedAgentRegistry} from '@back/services/agents';

export const chatService = (isCluster: boolean): ChatService => {
  const sessionManager = isCluster ? new RedisSessionStorageImpl() : new LocalSessionStorageImpl();
  // В портальном режиме разрешаем simple, react и predefined
  const service = new ChatServiceImpl(sessionManager, gigachatOptions, ['simple', 'react', 'predefined']);
  
  // Реакт-агент доступен только на бэкенде (портальный режим)
  service.registerAgent(new ReactChatAgent(sessionManager));
  
  // Predefined агент с новым реестром (только в портальном режиме)
  service.registerAgent(new PredefinedChatAgent(sessionManager, predefinedAgentRegistry));
  
  return service;
};
