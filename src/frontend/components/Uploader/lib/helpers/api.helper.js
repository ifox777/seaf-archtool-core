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
      Temnyakov Nikolay <temnjakovn@gmail.com>, Sber

  Contributors:
      Temnyakov Nikolay <temnjakovn@gmail.com>, Sber - 2025
*/

export const handledRequest = async(url, options = {}, args) => {
    try {
        const request =  await fetch(url, options);
        const text = !request.ok ? await request.text() : '';
        const response = request.ok ? await request.json() : text ? JSON.parse(text) : undefined;

        if (!request.ok) {
            handleError(response, request.status, args);
        } else {
            return response;
        }
        return undefined;
    } catch (e) {
        return undefined;
    }
};

const notifySuccess = (successMsg, data) => {
    const msgText = typeof successMsg === 'function' ? successMsg(data) : successMsg;
   console.log({ text: msgText, type: 'success' });
};

export async function uploadFile(url, formData, options) {
    return await handledRequest(url, {
        method: 'POST',
        headers: {
            'Access-Control-Allow-Origin': '*'
            // 'Content-Type': 'multipart/form-data'
        },
        body: formData
    }, options).then((result) => {
        if (result && options?.successMsg) notifySuccess(options.successMsg, result);
        return result;
    });
}

export const handleError = (error, code, options) => {
    if (error) {
        if (code === 500 || code === 409) {
         console.error({ text: options?.[500] ?? error.message, type: 'error' });
        }  else if (error?.message) {
           console.error({ text: error.message, type: 'error' });
        } else {
            console.error('ERROR : ', error.message);
        }
    }
};
