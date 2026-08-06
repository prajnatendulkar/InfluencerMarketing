import { campaignService } from '../services/campaignService.js';
import { ApiResponse, ApiError } from '../utils/apiError.js';

export const getCampaigns = async (req, res, next) => {
  try {
    const data = await campaignService.getAll();
    res.status(200).json(new ApiResponse(200, data, 'Campaigns list retrieved'));
  } catch (error) {
    next(error);
  }
};

export const getCampaignById = async (req, res, next) => {
  try {
    const data = await campaignService.getById(req.params.id);
    res.status(200).json(new ApiResponse(200, data, 'Campaign report retrieved'));
  } catch (error) {
    next(error);
  }
};

export const createCampaign = async (req, res, next) => {
  try {
    const { productDomain, minAge, maxAge, startDate, contentType, objective } = req.body;

    // 1. Product Domain validation
    const validDomains = ['Food', 'Fitness', 'Cosmetics'];
    if (!productDomain || !validDomains.includes(productDomain)) {
      throw new ApiError(400, 'Product Domain is required and must be one of Food, Fitness, Cosmetics');
    }

    // 2. Objective validation
    if (!objective || typeof objective !== 'string' || !objective.trim()) {
      throw new ApiError(400, 'Primary Campaign Objective is required');
    }

    // 3. Age validation
    const minAgeNum = Number(minAge);
    const maxAgeNum = Number(maxAge);
    if (isNaN(minAgeNum) || minAgeNum < 14 || minAgeNum > 100) {
      throw new ApiError(400, 'Minimum target age must be between 14 and 100');
    }
    if (isNaN(maxAgeNum) || maxAgeNum < 14 || maxAgeNum > 100) {
      throw new ApiError(400, 'Maximum target age must be between 14 and 100');
    }
    if (minAgeNum > maxAgeNum) {
      throw new ApiError(400, 'Minimum target age cannot be greater than maximum target age');
    }

    // 4. Start Date validation (minimum selectable date is current date)
    if (startDate) {
      const start = new Date(startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (isNaN(start.getTime()) || start < today) {
        throw new ApiError(400, 'Start Date cannot be in the past. Minimum selectable date is the current date.');
      }
    }

    // 5. Delivery Format / contentType validation
    const validFormats = [
      'Instagram Reel',
      'Instagram Post',
      'YouTube Video',
      'YouTube Shorts',
      'Twitter Post',
      'Multi-Platform Bundle',
    ];
    if (contentType && !validFormats.includes(contentType)) {
      throw new ApiError(400, `Delivery format must be one of: ${validFormats.join(', ')}`);
    }

    const data = await campaignService.create(req.body);
    res.status(201).json(new ApiResponse(201, data, 'Campaign created successfully'));
  } catch (error) {
    next(error);
  }
};

export const getDashboardMetrics = async (req, res, next) => {
  try {
    const data = await campaignService.getMetrics();
    res.status(200).json(new ApiResponse(200, data, 'Dashboard metrics retrieved'));
  } catch (error) {
    next(error);
  }
};
