import axios from 'axios';

const PYTHON_API = process.env.PYTHON_API_URL || 'http://127.0.0.1:8000';

export async function checkPythonAIHealth() {
  try {
    const response = await axios.get(`${PYTHON_API}/health`, { timeout: 2000 });
    return response.status === 200 && response.data?.status === 'ok';
  } catch (err) {
    return false;
  }
}

export async function analyzeComment(text) {
  try {
    const response = await axios.post(`${PYTHON_API}/sentiment`, { text }, { timeout: 4000 });
    return response.data;
  } catch (err) {
    console.error('[Python AI] Comment analysis error:', err.message);
    throw new Error(`Python AI Service unavailable: ${err.message}`);
  }
}

export async function analyzeCampaign(campaign) {
  try {
    const text =
      campaign?.objective ||
      campaign?.description ||
      campaign?.text ||
      '';
    const response = await axios.post(`${PYTHON_API}/sentiment`, { text }, { timeout: 4000 });
    return response.data;
  } catch (err) {
    console.error('[Python AI] Campaign analysis error:', err.message);
    throw new Error(`Python AI Service unavailable: ${err.message}`);
  }
}

export async function predictEngagementRate({ likes = 0, views = 0, subscribers = 0, comments = 0 } = {}) {
  try {
    const payload = { likes, views, subscribers, comments };
    const response = await axios.post(`${PYTHON_API}/engagement-rate`, payload, { timeout: 10000 });
    return response.data;
  } catch (err) {
    console.error('[Python AI] Engagement rate prediction error:', err.message);
    throw new Error(`Engagement rate prediction failed: ${err.message}`);
  }
}
export async function analyzeCommentsBatch(comments = []) {
  if (!comments || !Array.isArray(comments) || comments.length === 0) {
    throw new Error('Comments array must not be empty for authenticity analysis');
  }
  try {
    const response = await axios.post(`${PYTHON_API}/authenticity`, { comments }, { timeout: 8000 });
    return response.data;
  } catch (err) {
    console.error('[Python AI] Authenticity analysis error:', err.message);
    throw new Error(`Authenticity analysis failed: ${err.message}`);
  }
}
