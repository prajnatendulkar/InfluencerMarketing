import { campaignService } from '../services/campaignService.js';
import { ApiResponse, ApiError } from '../utils/apiError.js';

export const getCampaigns = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user._id ? req.user._id.toString() : req.user.id) : null;
    const teamId = req.user ? (req.user.brandId ? req.user.brandId.toString() : (req.user._id ? req.user._id.toString() : req.user.id)) : null;
    const data = await campaignService.getAll(userId, teamId);
    res.status(200).json(new ApiResponse(200, data, 'Campaigns list retrieved'));
  } catch (error) {
    next(error);
  }
};

export const getCampaignById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id || id === 'undefined' || id === 'null') {
      return res.status(400).json(new ApiError(400, 'Invalid campaign ID parameter'));
    }

    const userId = req.user ? (req.user._id ? req.user._id.toString() : req.user.id) : null;
    const teamId = req.user ? (req.user.brandId ? req.user.brandId.toString() : (req.user._id ? req.user._id.toString() : req.user.id)) : null;

    const data = await campaignService.getById(id, userId, teamId);
    if (!data) {
      return res.status(404).json(new ApiError(404, 'Campaign not found'));
    }

    res.status(200).json(new ApiResponse(200, data, 'Campaign report retrieved'));
  } catch (error) {
    next(error);
  }
};

export const createCampaign = async (req, res, next) => {
  try {
    const { productDomain, minAge, maxAge, startDate, objective, name } = req.body;
    const userId = req.user ? (req.user._id ? req.user._id.toString() : req.user.id) : null;

    // 1. Campaign Name validation
    if (!name || typeof name !== 'string' || !name.trim()) {
      throw new ApiError(400, 'Campaign Name is required');
    }

    // 2. Product Domain validation
    if (!productDomain || typeof productDomain !== 'string' || !productDomain.trim()) {
      throw new ApiError(400, 'Product Domain is required');
    }

    // 3. Objective validation
    if (!objective || typeof objective !== 'string' || !objective.trim()) {
      throw new ApiError(400, 'Primary Campaign Objective is required');
    }

    // 4. Age validation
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

    // 5. Start Date validation (minimum selectable date is current date)
    if (startDate) {
      const start = new Date(startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (isNaN(start.getTime()) || start < today) {
        throw new ApiError(400, 'Start Date cannot be in the past. Minimum selectable date is current date.');
      }
    }

    const data = await campaignService.create({ ...req.body, user: userId, userObj: req.user });
    res.status(201).json(new ApiResponse(201, data, 'Campaign created successfully'));
  } catch (error) {
    next(error);
  }
};

export const deleteCampaign = async (req, res, next) => {
  try {
    await campaignService.deleteCampaign(req.params.id, req.user);
    res.status(200).json(new ApiResponse(200, true, 'Campaign deleted successfully'));
  } catch (error) {
    next(error);
  }
};

export const getDashboardMetrics = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user._id ? req.user._id.toString() : req.user.id) : null;
    const teamId = req.user ? (req.user.brandId ? req.user.brandId.toString() : (req.user._id ? req.user._id.toString() : req.user.id)) : null;
    const data = await campaignService.getMetrics(userId, teamId);
    res.status(200).json(new ApiResponse(200, data, 'Dashboard metrics retrieved'));
  } catch (error) {
    next(error);
  }
};
