import { influencerService } from '../services/influencerService.js';
import { ApiResponse } from '../utils/apiError.js';

export const getInfluencers = async (req, res, next) => {
  try {
    const data = await influencerService.getAll(req.query);
    res.status(200).json(new ApiResponse(200, data, 'Influencers fetched successfully'));
  } catch (error) {
    next(error);
  }
};

export const getInfluencerById = async (req, res, next) => {
  try {
    const data = await influencerService.getById(req.params.id);
    res.status(200).json(new ApiResponse(200, data, 'Influencer details fetched'));
  } catch (error) {
    next(error);
  }
};

export const compareInfluencers = async (req, res, next) => {
  try {
    const { ids } = req.body;
    const data = await influencerService.compare(ids);
    res.status(200).json(new ApiResponse(200, data, 'Comparison dataset generated'));
  } catch (error) {
    next(error);
  }
};
