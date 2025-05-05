import fs from "fs";
import {Agent} from "node:https";
import {AgentOptions} from "node:https";
import {GigaChatClientConfig} from "gigachat";

const httpsAgent = (options?: AgentOptions, ca_bundle_file?: string, cert_file?: string, key_file?: string): Agent => {

  if (ca_bundle_file && fs.existsSync(ca_bundle_file)) {
    options.ca = fs.readFileSync(ca_bundle_file);
    options = {
      ...options,
      rejectUnauthorized: true
    }
  }

  if (cert_file && key_file && fs.existsSync(cert_file) && fs.existsSync(key_file)) {
    options.cert = fs.readFileSync(cert_file);
    options.key = fs.readFileSync(key_file);
  }

  return new Agent(options);
};

export const gigachatOptions = (options?: GigaChatClientConfig): GigaChatClientConfig => {
  if(!options) options = {};

  // Добавляем HTTPS агента
  const ca_bundle_file = process.env.VUE_APP_GIGACHAT_CA_BUNDLE_FILE;
  const cert_file = process.env.VUE_APP_GIGACHAT_CERT_FILE;
  const key_file = process.env.VUE_APP_GIGACHAT_KEY_FILE;

  // Если указаны параметры сертификатов и нет credentials, используем их
  if (!process.env.VUE_APP_GIGACHAT_CREDENTIAL && ca_bundle_file && cert_file && key_file) {
    options.httpsAgent = httpsAgent({}, ca_bundle_file, cert_file, key_file);
  } else {
    // В противном случае используем агент без проверки сертификатов
    options.httpsAgent = httpsAgent({ rejectUnauthorized: false });
  }

  // Добавляем base_url, если он задан
  if (process.env.VUE_APP_GIGACHAT_BASE_URL) {
    options.baseUrl = process.env.VUE_APP_GIGACHAT_BASE_URL;
  }

  return options;
};
