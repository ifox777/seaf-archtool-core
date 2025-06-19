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

import {PullDataFn} from "@global/gigachat/agent/type/PullDataFn";
import {ChatService} from "@global/gigachat/ChatService";
import {BrowserSessionStorageImpl} from "@global/gigachat/session/BrowserSessionStorageImpl";
import {gigachatOptions} from "./GigachatOptionsHelper";
import {ChatServiceImpl} from "@global/gigachat/ChatServiceImpl";
import env from '@front/helpers/env';
import ChatServiceProxy from '@front/helpers/gigachat/ChatServiceProxy';

export const chatService = (pullData: PullDataFn): ChatService => {
  if (env.isBackendMode) {
    return new ChatServiceProxy();
  } else {
    const sessionManager = new BrowserSessionStorageImpl();
    return new ChatServiceImpl(sessionManager, pullData, gigachatOptions);
  }
}
