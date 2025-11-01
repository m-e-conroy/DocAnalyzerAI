const fs = require('fs').promises;
const path = require('path');
const { Parser } = require('@json2csv/plainjs');
const XLSX = require('xlsx');
const { getQueryFromDb } = require('./database');
const logger = require('./logger');

async function exportResult(queryId, format, destination) {
  try {
    const query = await getQueryFromDb(queryId);
    
    if (!query) {
      throw new Error('Query not found');
    }

    const result = query.result;
    let filePath;

    switch (format.toLowerCase()) {
      case 'json':
        filePath = await exportAsJSON(result, destination);
        break;
      case 'csv':
        filePath = await exportAsCSV(result, destination);
        break;
      case 'xlsx':
        filePath = await exportAsXLSX(result, destination);
        break;
      case 'txt':
        filePath = await exportAsText(result, destination);
        break;
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }

    // Mark query as exported
    query.exported = true;
    
    logger.info('Result exported successfully:', filePath);
    return filePath;
  } catch (error) {
    logger.error('Failed to export result:', error);
    throw error;
  }
}

async function exportAsJSON(result, destination) {
  const filePath = destination || path.join(process.cwd(), `export_${Date.now()}.json`);
  const jsonData = JSON.stringify(result, null, 2);
  await fs.writeFile(filePath, jsonData, 'utf8');
  return filePath;
}

async function exportAsCSV(result, destination) {
  const filePath = destination || path.join(process.cwd(), `export_${Date.now()}.csv`);
  
  // Convert result to flat array of objects for CSV
  let data = [];
  if (result.data && Array.isArray(result.data)) {
    data = result.data;
  } else if (result.answer) {
    data = [{ answer: result.answer, confidence: result.confidence || 0 }];
  }

  const parser = new Parser();
  const csv = parser.parse(data);
  await fs.writeFile(filePath, csv, 'utf8');
  return filePath;
}

async function exportAsXLSX(result, destination) {
  const filePath = destination || path.join(process.cwd(), `export_${Date.now()}.xlsx`);
  
  // Convert result to worksheet data
  let data = [];
  if (result.data && Array.isArray(result.data)) {
    data = result.data;
  } else if (result.answer) {
    data = [{ answer: result.answer, confidence: result.confidence || 0 }];
  }

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Results');
  
  XLSX.writeFile(workbook, filePath);
  return filePath;
}

async function exportAsText(result, destination) {
  const filePath = destination || path.join(process.cwd(), `export_${Date.now()}.txt`);
  
  let text = '';
  if (result.answer) {
    text += `Answer: ${result.answer}\n\n`;
  }
  if (result.confidence) {
    text += `Confidence: ${(result.confidence * 100).toFixed(2)}%\n\n`;
  }
  if (result.sources && result.sources.length > 0) {
    text += `Sources:\n${result.sources.join('\n')}\n\n`;
  }
  if (result.data) {
    text += `Data:\n${JSON.stringify(result.data, null, 2)}\n`;
  }

  await fs.writeFile(filePath, text, 'utf8');
  return filePath;
}

module.exports = {
  exportResult
};
