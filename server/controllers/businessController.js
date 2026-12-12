const Business = require('../models/Business');
const { ensureOwnedBusiness } = require('../middleware/ownershipMiddleware');
const asyncHandler = require('../utils/asyncHandler');

function formatBusiness(doc) {
  return {
    id: doc._id.toString(),
    ownerId: doc.ownerId.toString(),
    businessName: doc.businessName,
    businessType: doc.businessType,
    industryCategory: doc.industryCategory || '',
    gstNumber: doc.gstNumber || '',
    city: doc.city || '',
    state: doc.state || '',
    currency: doc.currency,
    monthlyFixedObligations: doc.monthlyFixedObligations,
    cashReserveBalance: doc.cashReserveBalance,
    activeLoanCount: doc.activeLoanCount,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

const listBusinesses = asyncHandler(async (req, res) => {
  const businesses = await Business.find({ ownerId: req.user._id }).sort({
    createdAt: -1,
  });

  res.status(200).json({
    success: true,
    data: {
      businesses: businesses.map(formatBusiness),
    },
  });
});

const createBusiness = asyncHandler(async (req, res) => {
  const {
    businessName,
    businessType,
    industryCategory,
    gstNumber,
    city,
    state,
    monthlyFixedObligations,
    cashReserveBalance,
    activeLoanCount,
  } = req.body;

  const business = await Business.create({
    ownerId: req.user._id,
    businessName,
    businessType,
    industryCategory,
    gstNumber: gstNumber || undefined,
    city,
    state,
    currency: 'INR',
    monthlyFixedObligations: monthlyFixedObligations ?? 0,
    cashReserveBalance: cashReserveBalance ?? 0,
    activeLoanCount: activeLoanCount ?? 0,
  });

  res.status(201).json({
    success: true,
    data: {
      business: formatBusiness(business),
    },
  });
});

const getBusinessById = asyncHandler(async (req, res) => {
  const business = await ensureOwnedBusiness(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    data: {
      business: formatBusiness(business),
    },
  });
});

const updateBusiness = asyncHandler(async (req, res) => {
  const business = await ensureOwnedBusiness(req.params.id, req.user._id);

  const updatableFields = [
    'businessName',
    'businessType',
    'industryCategory',
    'gstNumber',
    'city',
    'state',
    'monthlyFixedObligations',
    'cashReserveBalance',
    'activeLoanCount',
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      business[field] = req.body[field];
    }
  }

  await business.save();

  res.status(200).json({
    success: true,
    data: {
      business: formatBusiness(business),
    },
  });
});

module.exports = {
  listBusinesses,
  createBusiness,
  getBusinessById,
  updateBusiness,
};
