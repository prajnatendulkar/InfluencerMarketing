import { campaignService } from '../services/campaignService.js';
import { ApiResponse } from '../utils/apiError.js';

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
