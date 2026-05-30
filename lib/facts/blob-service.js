// @flow

import { usingStagingServices } from '../utils/using-staging-services.js';

type BlobHTTPEndpoints = {
  +GET_BLOB: { +path: '/blob/:blobHash', +method: 'GET' },
  +ASSIGN_HOLDER: { +path: '/blob', +method: 'POST' },
  +ASSIGN_MULTIPLE_HOLDERS: { +path: '/holders', +method: 'POST' },
  +UPLOAD_BLOB: { +path: '/blob', +method: 'PUT' },
  +DELETE_BLOB: { +path: '/blob', +method: 'DELETE' },
  +REMOVE_MULTIPLE_HOLDERS: { +path: '/holders', +method: 'DELETE' },
  +GET_MEDIA: { +path: '/media/:mediaID', +method: 'GET' },
  +UPLOAD_MEDIA: { +path: '/media', +method: 'POST' },
};

export type BlobServiceHTTPEndpoint =
  BlobHTTPEndpoints[$Keys<BlobHTTPEndpoints>];

type BlobServiceConfig = {
  +url: string,
  +httpEndpoints: BlobHTTPEndpoints,
};

const httpEndpoints: BlobHTTPEndpoints = Object.freeze({
  GET_BLOB: {
    path: '/blob/:blobHash',
    method: 'GET',
  },
  ASSIGN_HOLDER: {
    path: '/blob',
    method: 'POST',
  },
  ASSIGN_MULTIPLE_HOLDERS: {
    path: '/holders',
    method: 'POST',
  },
  UPLOAD_BLOB: {
    path: '/blob',
    method: 'PUT',
  },
  DELETE_BLOB: {
    path: '/blob',
    method: 'DELETE',
  },
  REMOVE_MULTIPLE_HOLDERS: {
    path: '/holders',
    method: 'DELETE',
  },
  GET_MEDIA: { path: '/media/:mediaID', method: 'GET' },
  UPLOAD_MEDIA: { path: '/media', method: 'POST' },
});

const config: BlobServiceConfig = {
  url: usingStagingServices
    ? 'https://blob.staging.commtechnologies.org'
    : 'https://blob.commtechnologies.org',
  httpEndpoints,
};

export default config;
