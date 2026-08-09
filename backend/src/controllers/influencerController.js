import { influencerService, buildNormalizedComparison } from '../services/influencerService.js';
import { ApiResponse, ApiError } from '../utils/apiError.js';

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
    if (!data) {
      return res.status(404).json(new ApiError(404, 'Influencer not found'));
    }
    res.status(200).json(new ApiResponse(200, data, 'Influencer details fetched'));
  } catch (error) {
    next(error);
  }
};

export const compareInfluencers = async (req, res, next) => {
  try {
    const { ids } = req.body;
    const rawItems = await influencerService.compare(ids);
    const normalized = buildNormalizedComparison(rawItems);
    res.status(200).json(new ApiResponse(200, { items: rawItems, comparison: normalized }, 'Comparison dataset generated'));
  } catch (error) {
    next(error);
  }
};

export const addToCompareController = async (req, res, next) => {
  try {
    const creatorData = req.body;
    const doc = await influencerService.addToCompare(creatorData);
    res.status(201).json(new ApiResponse(201, doc, 'Creator stored for comparison in MongoDB'));
  } catch (error) {
    next(error);
  }
};

export const getComparedController = async (req, res, next) => {
  try {
    const items = await influencerService.getCompared();
    const normalized = buildNormalizedComparison(items);
    res.status(200).json(new ApiResponse(200, { items, comparison: normalized }, 'Active compared creators retrieved from MongoDB'));
  } catch (error) {
    next(error);
  }
};

export const removeFromCompareController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const doc = await influencerService.removeFromCompare(id);
    res.status(200).json(new ApiResponse(200, doc, 'Creator removed from active comparison'));
  } catch (error) {
    next(error);
  }
};

export const addBackToCompareController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const doc = await influencerService.addBackToCompare(id);
    res.status(200).json(new ApiResponse(200, doc, 'Creator added back to comparison matrix'));
  } catch (error) {
    next(error);
  }
};
