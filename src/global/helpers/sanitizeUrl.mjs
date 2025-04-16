export default function sanitizeUrl(input) {
    if (!URL.canParse(input)) {
        return false;
    }

    const processedInput = decodeURI(input.trim()).replace(/[^a-zA-Z0-9\-._~:/?#[\]@!$&'()*+,;=]/g, '');

    const url = new URL(processedInput);
        
    if (url.protocol !== 'http:' && url.protocol !== 'https:' && url.protocol !== 'file:' && url.protocol !== 'vscode-webview:') {
        return false;
    }

    return url;
}
