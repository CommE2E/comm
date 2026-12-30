// @flow

const { createReadStream } = require('fs');
const { google } = require('googleapis');

async function main() {
  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: './PLAY_STORE_PUBLISHING_KEY.json',
      scopes: ['https://www.googleapis.com/auth/androidpublisher'],
    });

    const androidPublisher = google.androidpublisher({
      version: 'v3',
      auth: auth,
    });

    const aab = createReadStream(
      'app/build/outputs/bundle/release/app-release.aab',
    );

    const insertResp = await androidPublisher.edits.insert({
      packageName: 'app.comm.android',
    });

    const editId = insertResp.data.id;
    if (!editId) {
      throw new Error('Google Play did not return an edit ID');
    }

    await androidPublisher.edits.bundles.upload({
      editId,
      packageName: 'app.comm.android',
      media: {
        mimeType: 'application/octet-stream',
        body: aab,
      },
    });

    await androidPublisher.edits.commit({
      packageName: 'app.comm.android',
      editId,
    });
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}

void main();
