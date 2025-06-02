import {GigaChatClientConfig} from 'gigachat';
import env, {Plugins} from '../env';

export const gigachatOptions = async (options?: GigaChatClientConfig): Promise<GigaChatClientConfig> => {
  if(!options) options = {};
  return {
    ...options,
    credentials: env.gigachatCredential,
    scope: env.gigachatScope,
    ...env.isPlugin(Plugins.idea) ? await ideaPluginOptions() : devServerOptions()
  }
}

const ideaPluginOptions = async () => {
  const { port } = await window.$PAPI.startGigachatProxy();
  return {
    dangerouslyAllowBrowser: true,
    authUrl: `http://localhost:${port}/oauth`,
    baseUrl: `http://localhost:${port}`
  }
}

const devServerOptions = () => {
  return {
    dangerouslyAllowBrowser: true,
    authUrl: "/oauth",
    baseUrl: ""
  }
}
