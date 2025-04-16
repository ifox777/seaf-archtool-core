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
