import {v4 as uuidv4} from 'uuid';
import env from "@front/helpers/env";
import { sendEvent, setConfig, setMeta, setProfile } from '@sbol/clickstream-agent';
import router from '../router';


const USER_HASH_KEY = 'seaf_user_hash';

function getUserHash(): string {
  let userHash = localStorage.getItem(USER_HASH_KEY);
  if (!userHash) {
    userHash = uuidv4();
    localStorage.setItem(USER_HASH_KEY, userHash);
  }
  return userHash;
}

export const enableClickstream = (): void => {
  //запускаем только для web, плагины надо отдельно смотреть
  if (env.isPlugin()) {
    console.log('Это плагин, clickstream не подключен');
    return;
  }
  const reportUrl = process.env.VUE_APP_CLICKSTREAM_REPORT_URL;
  const apiKey = process.env.VUE_APP_CLICKSTREAM_API_KEY;
  if (!reportUrl || !apiKey) {
    console.log('Не указаны настройки clickstream в окружении VUE_APP_CLICKSTREAM_REPORT_URL и VUE_APP_CLICKSTREAM_API_KEY, запустить не полуится');
    return;
  }

  try {
    const userHash = getUserHash();
    setConfig({
      reportUrl: reportUrl
    });
    setMeta({
      apiKey: apiKey
    });
    setProfile({
      hashUserLoginId: userHash,
      appVersion: __APP_VERSION__
    });
  } catch (e: any) {
    console.error('Ошибка запуска clickstream', e);
    return;
  }

  router.afterEach((to, from) => {
    sendEvent({
      eventCategory: 'page_load',
      eventAction: 'page loaded',
      value: to.path,
      properties: [{
        key: 'target_full_path',
        value: to.fullPath
      }, {
        key: 'from_full_path',
        value: from.fullPath
      }, {
        key: 'platform',
        value: 'web'
      }]
    }).catch( e => { console.log('Ошибка отправки события в clickstream: ', e); });
  });
};
