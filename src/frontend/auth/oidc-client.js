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
        window.location = user?.state || `${window.origin}/main`;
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
