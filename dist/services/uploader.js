import axios from 'axios';
import FormData from 'form-data';
export class Uploader {
    static async uploadToTmpLink(fileBuffer, fileName) {
        const form = new FormData();
        form.append('file', fileBuffer, { filename: fileName });
        try {
            const response = await axios.post('https://tmpfile.link/api/upload', form, {
                headers: {
                    ...form.getHeaders(),
                },
                maxContentLength: Infinity,
                maxBodyLength: Infinity
            });
            const data = response.data;
            if (data.status === 'error') {
                throw new Error(`Upload failed: ${data.message}`);
            }
            // The response format from docs:
            // {
            //   "fileName": "...",
            //   "downloadLink": "...",
            //   "downloadLinkEncoded": "...",
            //   "size": ...,
            //   "type": "..."
            // }
            if (!data.downloadLink) {
                // Sometimes APIs return different error structures, but based on docs, it should have downloadLink
                throw new Error('Upload failed: No download link returned. Response: ' + JSON.stringify(data));
            }
            return {
                fileName: data.fileName,
                downloadLink: data.downloadLink,
                size: data.size
            };
        }
        catch (error) {
            throw new Error(`Failed to upload to TmpLink: ${error.message}`);
        }
    }
}
