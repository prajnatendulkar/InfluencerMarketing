import axios from 'axios';

const PYTHON_API = process.env.PYTHON_API_URL || 'http://127.0.0.1:8001';

export async function analyzeComment(text) {
  try {
    const response = await axios.post(`${PYTHON_API}/predict`, { text });
    return response.data;
  } catch (err) {
    console.error('Python AI Error:', err.message);
    throw err;
  }
}

export async function analyzeCampaign(campaign) {
  try {
    const text =
      campaign?.objective ||
      campaign?.description ||
      campaign?.text ||
      '';
    const response = await axios.post(`${PYTHON_API}/predict`, { text });
    return response.data;
  } catch (err) {
    console.error('Python AI Campaign Error:', err.message);
    throw err;
  }
}
