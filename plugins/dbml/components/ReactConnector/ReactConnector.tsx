/*
  Copyright (C) 2023 Sber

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
      Vladislav Markin, Sber

  Contributors:
      Vladislav Markin, Sber - 2025
*/


import { Root, createRoot } from 'react-dom/client';
import { App } from '../libCode/libCode.mjs';

export class ReactConnector {
  root: Root;

  constructor(el: HTMLElement) {
    this.root = createRoot(el);
  }

  render(schema: any) {
    (this.root.render as any)(<App schema={schema} />);
  }

  renderError(error: any) {
    (this.root.render as any)(<div>Something went wrong: {JSON.stringify(error)}</div>);
  }
}
