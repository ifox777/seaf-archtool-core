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
      Vladislav Markin <markinvy@yandex.ru>, Sber

  Contributors:
      Nikolay Temnyakov <temnjakovn@gmail.com>, Sber - 2025
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2023
*/

export default {
    login() {
      const currentUrl = window.location.href;
      window.OidcUserManager.signinRedirect({ state: currentUrl })
        .then(() => {
          // eslint-disable-next-line no-console
          console.log('Redirecting to login...');
        })
        .catch(error => {
          // eslint-disable-next-line no-console
          console.error('Login error:', error);
        });
    },
    logout() {
        window.OidcUserManager.signoutRedirect()
            .then(() => {
                // eslint-disable-next-line no-console
                console.log('User logged out');
            })
            .catch(error => {
                // eslint-disable-next-line no-console
                console.error(error);
            });
    },
    async signinCallback() {
      try {
        const user = await window.OidcUserManager.signinCallback();

        if (user?.state) {
          window.location.href = user?.state || `${window.origin}/main`;
        } else {
          window.location.reload();
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Signin callback error:', err);
      }
    },
    async getAccessToken() {
      const user = await window.OidcUserManager.getUser();

      if (user?.expired) {
        // eslint-disable-next-line no-console
        console.warn('Token is missing or expired. Logging out...');
        this.logout();
        return null;
      }

      return user?.access_token;
    }
};
