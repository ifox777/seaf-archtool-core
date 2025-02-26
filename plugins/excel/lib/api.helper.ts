import useNotificationStore from '@/store/notification';

const storeNotification = useNotificationStore();

interface MessageCodes<T> {
  successMsg?: string | ((data: T) => string);
  500?: string;
  403?: string;
}

interface MessageAndTimeouts<T> extends MessageCodes<T> {
  timeout?: number;
}

export interface ResponseWrapper<T> {
  data: T;
  success: boolean;
}

interface ResponseError {
  code: string; // EXCEPTION_COMMON
  data: string;
  message: string;
  stackTrace: string;
  success: string;
}

export async function uploadFile<T = never>(
  url: string,
  formData: FormData,
  options?: MessageCodes<T>
) {
  return await handledRequest<T>(
    url,
    {
      method: 'POST',
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: formData,
    },
    options
  ).then((result) => {
    if (result && options?.successMsg)
      notifySuccess(options.successMsg, result as T);
    return result as T;
  });
}

const notifySuccess = <T>(
  successMsg: string | ((data: T) => string),
  data: T
) => {
  const msgText =
    typeof successMsg === 'function' ? successMsg(data) : successMsg;

  storeNotification.addNotification({
    text: msgText,
    type: 'success',
  });
};

export const handledRequest = async <T>(
  url: string,
  options: RequestInit = {},
  args?: MessageAndTimeouts<never>
): Promise<ResponseWrapper<T> | undefined> => {
  try {
    const request = args?.timeout
      ? await fetchWithTimeout(url, options, args?.timeout)
      : await fetchNoTimeout(url, options);
    const text = !request.ok ? await request.text() : '';
    const response = request.ok
      ? await request.json()
      : text
        ? JSON.parse(text)
        : undefined;
    if (request.status === 401) {
      //await clearCookiesAndLogout();
    } else if (!request.ok) {
      handleError(response, request.status, args);
    } else {
      return response;
    }
    return undefined;
  } catch (e) {
    return undefined;
  }
};

export const handleError = (
  error: ResponseError,
  code?: number,
  options?: { 403?: string; 500?: string }
) => {
  if (error) {
    if (code == 500 || code === 409) {
      // const text = error.code === 'EXCEPTION_COMMON'
      storeNotification.addNotification({
        text: options?.[500] ?? error.message,
        type: 'error',
      });
    } else if (code == 403) {
      storeNotification.addNotification({
        text:
          options?.[code] ??
          'У вас нет прав на выполнение данной операции. Обратитесь к администратору',
        type: 'error',
      });
    } else if (error?.message) {
      storeNotification.addNotification({
        text: error.message,
        type: 'error',
      });
    } else {
      console.error('ERROR : ', error.message);
    }
  }
};

export const fetchWithTimeout = async (
  url: string,
  options: RequestInit = {},
  timeout = 10
) => {
  const controller = new AbortController();
  const id = setTimeout(() => {
    // just return to login, logout shouldn't be possible
   // returnToLogin();
    handleError({ message: 'Сервер недоступен. Проверьте ваше соединение' });
    controller.abort();
  }, timeout);

  const response = await fetch(url, {
    ...options,
    signal: controller.signal,
  });
  clearTimeout(id);

  return response;
};

export const fetchNoTimeout = async (
  url: string,
  options: RequestInit = {}
) => {
  const response = await fetch(url, {
    ...options,
  });

  return response;
};


// const uploadDictionaryFile = async (
//   requestData: FormData,
//   dictionaryId?: string
// ) => {
//   const url = dictionaryId
//     ? DICTIONARIES_UPLOAD + '/' + dictionaryId
//     : DICTIONARIES_UPLOAD;
//   return await uploadFile<Dictionary>(url, requestData, {
//     successMsg: (dictionary) =>
//       `Справочник «${dictionary.name}» успешно загружен`,
//     500: 'Справочник с таким наименованием уже создан',
//   });
// };
