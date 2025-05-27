import {GigaChatClientConfig} from "gigachat";
import env from "../env";

export const gigachatOptions = async (options?: GigaChatClientConfig): Promise<GigaChatClientConfig> => {
  if(!options) options = {};
  const { port } = await window.$PAPI.startGigachatProxy()
  return {
    ...options,
    credentials: env.dochub.VUE_APP_GIGACHAT_CREDENTIAL,
    scope: env.dochub.VUE_APP_GIGACHAT_SCOPE,
    dangerouslyAllowBrowser: true,
    authUrl: `http://localhost:${port}/oauth`,
    baseUrl: `http://localhost:${port}`
  }
}
