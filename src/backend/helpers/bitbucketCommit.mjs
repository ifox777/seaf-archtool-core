/*
  Copyright (C) 2023 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

          http://www.apache.org/licenses/LICENSE-2.0

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber

  Contributors:
      Alexandr Anenburg <anenburg.alexandr@mail.ru>, Sber - 2025
      Alexander Romashin <romashin.a.va@sberbank.ru>, Sber - 2025
*/

import axios from 'axios';
import FormData from 'form-data';
import bitbucket from './bitbucket.mjs';

const getRepositoryOptions = () => {
    const [protocol, projectID, repositoryID, source] =
        process.env.VUE_APP_DOCHUB_ROOT_MANIFEST.split(':');
    const [branch] = source.split('@');
    const baseURL = process.env.VUE_APP_DOCHUB_BITBUCKET_URL;
    return {
        protocol,
        projectID,
        repositoryID,
        source,
        branch,
        baseURL: baseURL.endsWith('/') ? baseURL : `${baseURL}/`
    };
};

const checkItWasRequestWithoutChanges = (err) => {
    return (
        err?.response?.status === 409 &&
        err?.response?.data?.errors[0]?.message ===
        'The content provided is the same as what already exists. No change was committed.'
    );
};

const createBranch = (newBranchName) => {
    const {baseURL, projectID, repositoryID, branch} = getRepositoryOptions();
    const url = `${baseURL}rest/api/1.0/projects/${projectID}/repos/${repositoryID}/branches`;

    const body = {
        name: newBranchName,
        startPoint: `refs/heads/${branch}`
    };

    return new Promise((resolve, rej) => {
        axios({
            method: 'POST',
            url,
            data: body
        })
            .then((res) => {
                resolve(res);
            })
            .catch((err) => {
                rej(err);
            });
    });
};

const updateFile = (branch, fileName, content) => {
    const {baseURL, projectID, repositoryID} = getRepositoryOptions();

    const url = `${baseURL}rest/api/1.0/projects/${projectID}/repos/${repositoryID}/browse/${fileName}`;

    const body = new FormData();
    body.append('branch', branch);
    body.append('sourceCommitId', 'HEAD');
    body.append('content', content);

    const headers = body.getHeaders();

    return new Promise((resolve, reject) => {
        axios({
            method: 'PUT',
            headers,
            url,
            data: body
        })
            .then((res) => {
                resolve(res);
            })
            .catch((err) => {
                if (checkItWasRequestWithoutChanges(err)) {
                    resolve();
                } else {
                    reject(err);
                }
            });
    });
};

const createNewFile = async(branch, fileName, content) => {
    const {baseURL, projectID, repositoryID} = getRepositoryOptions();

    const url = `${baseURL}rest/api/1.0/projects/${projectID}/repos/${repositoryID}/${fileName}`;

    const body = new FormData();
    body.append('branch', branch);
    body.append('type', 'file');
    body.append('content', content);

    const headers = body.getHeaders();

    return new Promise((resolve, rej) => {
        axios({
            method: 'PUT',
            headers,
            url,
            data: body
        })
            .then((res) => {
                resolve(res);
            })
            .catch((err) => {
                rej(err);
            });
    });
};

const writeFile = (branch, fileName, content) => {
    return new Promise((resolve, reject) => {
        updateFile(branch, fileName, content)
            .then((result) => resolve(result))
            .catch((err) => {
                if (err?.response?.status === 404) {
                    createNewFile(branch, fileName, content)
                        .then((result) => {
                            resolve(result);
                        })
                        .catch((err) => {
                            reject(err);
                        });
                } else {
                    reject(err);
                }
            });
    });
};

const writeFileWithDelay = (branch, fileName, content, delay) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            writeFile(branch, fileName, content).then(resolve).catch(reject);
        }, delay);
    });
};

const writeFileListWidthDelay = (branch, contentObject) => {
    const DELAY = 100;
    let delayCounter = -50;
    const dataList = Object.entries(contentObject);

    const promises = dataList.map(([path, data]) => {
        delayCounter += DELAY;
        return writeFileWithDelay(branch, path, data, delayCounter);
    });

    return Promise.all(promises);
};

const createPR = (fromBranch) => {
    const {baseURL, projectID, repositoryID, branch} = getRepositoryOptions();

    const url = `${baseURL}rest/api/1.0/projects/${projectID}/repos/${repositoryID}/pull-requests`;

    const body = {
        title: 'SEAF commit',
        // description: 'Описание для PR',
        closeSourceBranch: true,
        fromRef: {
            id: `refs/heads/${fromBranch}`
        },
        toRef: {
            id: `refs/heads/${branch}`
        }
    };

    return new Promise((resolve, rej) => {
        axios({
            method: 'POST',
            url,
            data: body
        })
            .then((res) => {
                resolve(res);
            })
            .catch((err) => {
                rej(err);
            });
    });
};

const mergePR = (prId, version) => {
    const {baseURL, projectID, repositoryID} = getRepositoryOptions();

    const url = `${baseURL}rest/api/1.0/projects/${projectID}/repos/${repositoryID}/pull-requests/${prId}/merge`;

    const body = {
        version
    };

    return new Promise((resolve, rej) => {
        axios({
            method: 'POST',
            url,
            data: body
        })
            .then((res) => {
                resolve(res);
            })
            .catch((err) => {
                rej(err);
            });
    });
};

const commitToBitbucketApiV1 = (content) => {
    return new Promise((resolve, reject) => {
        const newBranchName = `commit/${Date.now()}`;

        createBranch(newBranchName)
            .then(() => {
                writeFileListWidthDelay(newBranchName, content)
                    .then(() => {
                        createPR(newBranchName)
                            .then(({data}) => {
                                const {id, version} = data;
                                mergePR(id, version)
                                    .then(resolve)
                                    .catch((err) => {
                                        err.commitStatus = 'merge PR';
                                        reject(err);
                                    });
                            })
                            .catch((err) => {
                                err.commitStatus = 'create PR';
                                reject(err);
                            });
                    })
                    .catch((err) => {
                        err.commitStatus = 'write files';
                        reject(err);
                    });
            })
            .catch((err) => {
                err.commitStatus = 'create branch';
                reject(err);
            });
    });
};

const commitToBitbucketApiV2 = (content) => {
    const {projectID, repositoryID, branch} = getRepositoryOptions();

    const requestUri = bitbucket.makeSourceURI(projectID, repositoryID);

    const data = new URLSearchParams();
    data.append('branch', branch);

    for (let url in content) {
        data.append(url, content[url]);
    }

    return axios({
        method: 'POST',
        url: requestUri.toString(),
        data
    });
};

export const commitToBitbucket = (content) => {
    switch (process.env.VUE_APP_DOCHUB_BITBUCKET_MODE) {
        case 'v1':
            return commitToBitbucketApiV1(content);
        case 'v2':
            return commitToBitbucketApiV2(content);
        default:
            throw Error('Некорректно указано значение VUE_APP_DOCHUB_BITBUCKET_MODE');
    }
};
