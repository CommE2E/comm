// @flow

import invariant from 'invariant';
import nodemailer, { type Transport } from 'nodemailer';

import { getCommConfig } from 'lib/utils/comm-config.js';
import { isDev } from 'lib/utils/dev-utils.js';

type PostmarkConfig = {
  +apiToken: string,
};

let cachedTransport: ?Transport;
async function getSendmail(): Promise<Transport> {
  if (cachedTransport) {
    return cachedTransport;
  }
  const postmark: ?PostmarkConfig = await getCommConfig({
    folder: 'secrets',
    name: 'postmark',
  });

  if (isDev && !postmark) {
    cachedTransport = nodemailer.createTransport({ sendmail: true });
    return cachedTransport;
  }

  invariant(postmark, 'Postmark config missing');
  cachedTransport = nodemailer.createTransport({
    host: 'smtp.postmarkapp.com',
    port: 587,
    secure: false,
    auth: {
      user: postmark.apiToken,
      pass: postmark.apiToken,
    },
    requireTLS: true,
  });
  return cachedTransport;
}

export default getSendmail;
