import {reactive} from 'vue';
import {withState} from 'plugins/test-upload/components/lib/helpers/helperWithState.mjs';
import {uploadFile} from 'plugins/test-upload/components/lib/helpers/api.helper.mjs';
import {FILE_UPLOAD} from 'plugins/test-upload/components/lib/constants/api.constants.mjs';

// state
const state = reactive({
    modals: {
        actionFile: false
    }
});

const setShowModal = (bool, key) => {
    state.modals[key] = bool;
};

const uploadUserFile = async(requestData) => {
    return await uploadFile(FILE_UPLOAD, requestData, {
        successMsg: (info) => {
            const {descriptor: { uploadCloudInfo: { serviceUrl }}} = info;
            return `Файл «${serviceUrl}» успешно загружен`;
        },
        500: 'Ошибка загрузки файла'
    });
};

export default () =>
    withState(
        {
            setShowModal,
            uploadUserFile
        },
        state
    );
