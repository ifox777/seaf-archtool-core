import {GigaChatClientConfig} from "gigachat";
import env from "../env";

export const gigachatOptions = (options?: GigaChatClientConfig): GigaChatClientConfig => {
  if(!options) options = {};
  return {
    ...options,
    credentials: env.dochub.VUE_APP_GIGACHAT_CREDENTIAL,
    scope: env.dochub.VUE_APP_GIGACHAT_SCOPE,
    dangerouslyAllowBrowser: true,
    authUrl: "http://localhost:8080/oauth",
    baseUrl: "http://localhost:8080"
  }
}
