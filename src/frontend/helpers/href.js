/*
  Copyright (C) 2021 owner Roman Piontik R.Piontik@mail.ru

  Copyright (C) 2022 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

  http://www.apache.org/licenses/LICENSE-2.0

  In any derivative products, you must retain the information of
  owner of the original code and provide clear attribution to the project

  https://dochub.info

  The use of this product or its derivatives for any purpose cannot be a secret.


  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      R.Piontik <r.piontik@mail.ru>

  Contributors:
      Navasardyan Suren, Sber - 2023
      R.Piontik <r.piontik@mail.ru> - 2023
*/

import env, {Plugins} from './env';
import routes from '@front/router/routes';
import uri from '@front/helpers/uri';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

const logger = getLoggerWithTag('/f/h/href');

function isLocalRoute(url) {
    logger.trace(() => `isLocalRoute? ${url}`);
    if (env.isPlugin(Plugins.idea) && url?.href.startsWith('file://')) {
        logger.trace(() => 'isLocalRoute = true, because work in plugin idea, url start with file://');
        return true;
    }
    const urlRoot = url.pathname.split('/')[1];
    for (let i = 0; i < routes.length; i++) {
        const route = routes[i].path.split('/')[1];
        logger.trace(() => [
            `isLocalRoute: check urlRoot === route result (${urlRoot === route})`,
            {title: 'urlRoot', obj: urlRoot},
            {title: 'route', obj: route}
        ]);
        if (urlRoot === route) {
            logger.trace(() => `isLocalRoute = true | ${url}`);
            return true;
        }
    }
    logger.trace(() => `isLocalRoute = false | ${url}`);
    return false;
}

// Работа с ссылками
export default {
    // Переход по URL
    gotoURL(ref) {
        logger.debug(() => `gotoURL: window.location [${window.location}]`);
        try {
            logger.debug(() => `gotoURL ${ref}`);
            if (uri.isExternalURI(ref)) {
                logger.trace(() => `gotoURL: isExternalURI ${ref}`);
                window.open(ref, 'blank_');
            } else {
                let refUrl = new URL(ref);
                const url = new URL(window.location + refUrl.hash);
                logger.trace(() => [
                    'gotoURL: not isExternalURI',
                    {title: 'url', obj: url}
                ]);
                if (isLocalRoute(url)) {
                    let pathname = url.pathname;
                    logger.trace(() => [
                        'gotoURL: it is local route, moved by params',
                        {title: 'path', obj: pathname},
                        {title: 'query', obj: Object.fromEntries(url.searchParams)},
                        {title: 'hash', obj: url.hash}
                    ]);
                    window.Router.push({path: pathname, query: Object.fromEntries(url.searchParams), hash: url.hash});
                } else {
                    logger.trace(() => 'gotoURL: it is not local route, open _blank');
                    window.open(url, 'blank_');
                }
            }
        } catch (e) {
            logger.error(() => `error when process ref ${ref} in gotoURL method`, e);
            if (env.isPlugin(Plugins.idea)) {
                let resultPath = ref.split('#')[1];
                logger.trace(() => `in idea if, push to route path = ${resultPath}`);
                window.Router.push({path: resultPath});
            }
        }
    },
    // Обрабатывает клик по ссылке
    onClickRef(event) {
        event.preventDefault();
        if (event.shiftKey) return false;
        const ref = event.currentTarget.href.baseVal || event.currentTarget.href;
        logger.trace(() => [
            'onClickRef: invoke',
            {title: 'baseVal', obj: event.currentTarget.href.baseVal},
            {title: 'href', obj: event.currentTarget.href},
            {title: 'ref', obj: ref},
			{title: 'event', obj: event}
        ]);
        if (!ref.length) return false;
        this.gotoURL(ref);
        return false;
    },

    // Обрабатывает элемент для сормирование корректных ссылок в нем
    elProcessing(el) {
        const refs = el?.querySelectorAll && el.querySelectorAll('[href]') || [];
        logger.trace(() => [
                'elProcessing',
                {title: 'refs', obj: refs}
            ]
        );
        for (let i = 0; i < refs.length; i++) {
            let element = refs[i];
            logger.trace(() => [
                    'elProcessing foreach',
                    {title: `ref[${i}]`, obj: element},
                    {title: `ref[${i}].href`, obj: element.href},
                    {title: `ref[${i}].hash`, obj: element.hash}
                ]
            );
            if (!element.hash) {
                refs[i].onclick = (event) => this.onClickRef(event);
            }
        }
    }
};
