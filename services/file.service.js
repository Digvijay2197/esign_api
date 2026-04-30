const axios = require('axios');
const fs = require('fs');
const docxPdf = require('docx-pdf');
const logger = require('../common/logger.js');


const uploadFile = async (details, file) => {
  await createFolder(details.folderName, details.userId);
  try {
    const url = `${process.env.FILE_UPLOAD_URL}${details.folderName}/${details.userId}/`;
    const config = {
      method: 'PUT',
      url: url + file.originalname,
      data: file.buffer,
      headers: {
        'Authorization': 'Basic ' + Buffer.from(process.env.FILEUSER + ':' + process.env.FILEPASS).toString('base64')
      }
    }
    const response = await axios(config);
    if (response?.request?.res?.responseUrl) {
      const data = new URLSearchParams({
        'path': `/files/${details.folderName}/${details.userId}/${file.originalname}`,
        'shareType': '3',
        'permissions': '1',
      });
      const publicUrl = await getPublicURL(data);
      return {
        url: publicUrl
      }
    }

  } catch (error) {
    logger.error(`[ERROR] IN UPLOAD FILE TO CDN ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const createFolder = async (folderName, userId) => {
  try {
    await axios.request({
      method: 'MKCOL',
      url: `${process.env.FILE_UPLOAD_URL}${folderName}`,
      "headers": {
        'Authorization': 'Basic ' + Buffer.from(process.env.FILEUSER + ':' + process.env.FILEPASS).toString('base64')
      }
    })
  } catch (error) {
    logger.error(`[ERROR] IN CREATE A FOLDER ---> ${JSON.stringify(error)}`);
  }
  try {
    await axios.request({
      method: 'MKCOL',
      url: `${process.env.FILE_UPLOAD_URL}${folderName}/${userId}`,
      "headers": {
        'Authorization': 'Basic ' + Buffer.from(process.env.FILEUSER + ':' + process.env.FILEPASS).toString('base64')
      }
    })
  } catch (error) {
    logger.error(`[ERROR] IN CREATE A SUB-FOLDER ---> ${JSON.stringify(error)}`);
  }
}

const getPublicURL = async (data) => {
  try {
    const config = {
      method: 'post',
      url: `${process.env.FILE_SHARE_URL}`,
      headers: {
        'Authorization': 'Basic ' + Buffer.from(process.env.FILEUSER + ':' + process.env.FILEPASS).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
        'OCS-APIRequest': true
      },
      data: data.toString(),
    }
    const response = await axios(config);
    return response?.data?.ocs?.data?.url + '/download';
  } catch (error) {
    logger.error(`[ERROR] IN GET PUBLIC URL ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

// Handle file upload and conversion
const convertToPDF = async (details, file) => {
  const { buffer, originalname: originalFileName } = file;
  let outputFilePath;
  if (originalFileName.endsWith('.docx')) {
    return new Promise((resolve, reject) => {
    outputFilePath = `converted/${originalFileName.replace('.docx', '.pdf')}`;
    convertWordToPDF(buffer, outputFilePath)
      .then(async (pdfBuffer) => {
        resolve(await uploadFile(details, { buffer: pdfBuffer, originalname: originalFileName.replace('.docx', '.pdf') }));
      })
      .catch((error) => {
        reject(error);
      });
    });
  } else {
    throw new Error('Unsupported file format');
  }
}

const convertWordToPDF = async (buffer, outputFilePath) => {
  return new Promise((resolve, reject) => {
    // Write the buffer to a temporary docx file
    const tempDocxFilePath = 'temp.docx';
    fs.writeFile(tempDocxFilePath, buffer, (err) => {
      if (err) {
        reject(err);
        return;
      }
      // Convert the temp docx file to PDF
      docxPdf(tempDocxFilePath, outputFilePath, async (error) => {
        if (error) {
          reject(error);
        } else {
          const pdfBuffer = fs.readFileSync(outputFilePath);
          fs.unlinkSync(tempDocxFilePath);
          fs.unlinkSync(outputFilePath);
          resolve(pdfBuffer);
        }
      });
    });
  });
};

const convertUrlToBuffer = async (imageUrl) => {
  const response = await fetch(imageUrl);
  return Buffer.from(await response.arrayBuffer());
}

const createJiraTicket = async (payload) => {
  try {
      const result = await axios.post(`${process.env.JIRA_URL}/ticket_for_esign`, payload);
      return result.data;
  } catch (error) {
      logger.error(`[ERROR] IN CREATING JIRA TICKET---> ${JSON.stringify(error)}`);
      throw error;
  }
}

module.exports = { uploadFile, convertToPDF, convertUrlToBuffer, createJiraTicket };

