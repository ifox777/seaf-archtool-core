// import { reactive } from 'vue';
// import { FILE_UPLOAD } from '../constants/api.constants';
// import { withState } from '../helpers/helperWithState';
// import {uploadFile} from '../helpers/api.helper.js';

// // state
// const state = reactive({
//     modals: {
//         actionFile: false
//     }
// });

// const setShowModal = (bool, key) => {
//     state.modals[key] = bool;
// };

// const uploadUserFile = async(requestData) => {
//     return await uploadFile(FILE_UPLOAD, requestData, {
//         successMsg: (info) => {
//             const {descriptor: { uploadCloudInfo: { serviceUrl }}} = info;
//             return `Файл «${serviceUrl}» успешно загружен`;
//         },
//         500: 'Ошибка загрузки файла'
//     });
// };

// export default () =>
//     withState(
//         {
//             setShowModal,
//             uploadUserFile
//         },
//         state
//     );
