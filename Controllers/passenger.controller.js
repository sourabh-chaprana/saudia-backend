import Passenger from '../Common/passenger.modal.js';
import jwt from 'jsonwebtoken';

// Get all passengers
export const getAllPassengers = async (req, res, next) => {
  try {
    const passengers = await Passenger.find().sort({ departureDate: -1, createdAt: -1 });
    res.json({
      success: true,
      count: passengers.length,
      data: passengers
    });
  } catch (error) {
    next(error);
  }
};

// Get passengers by flight details (same flight) - Now returns passengers where each has all travelers
export const getPassengersByFlight = async (req, res, next) => {
  try {
    const { flightNumber, departureDate, departureCity, arrivalCity } = req.query;

    if (!flightNumber || !departureDate) {
      return res.status(400).json({
        success: false,
        message: 'Flight number and departure date are required'
      });
    }

    // Parse departure date to match date part only (ignore time)
    const queryDate = new Date(departureDate);
    const startOfDay = new Date(queryDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(queryDate.setHours(23, 59, 59, 999));

    const query = {
      flightNumber: flightNumber.toUpperCase(),
      departureDate: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    };

    // Optionally filter by cities
    if (departureCity) {
      query.departureCity = departureCity;
    }
    if (arrivalCity) {
      query.arrivalCity = arrivalCity;
    }

    const passengers = await Passenger.find(query).sort({ createdAt: 1 });

    res.json({
      success: true,
      count: passengers.length,
      data: passengers
    });
  } catch (error) {
    next(error);
  }
};

// Get single passenger by ID
export const getPassengerById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const passenger = await Passenger.findById(id);

    if (!passenger) {
      return res.status(404).json({
        success: false,
        message: 'Passenger not found'
      });
    }

    res.json({
      success: true,
      data: passenger
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid passenger ID'
      });
    }
    next(error);
  }
};

// Create new passenger with flight itinerary and multiple travelers
export const createPassenger = async (req, res, next) => {
  try {
    const {
      travelersDetails, // Array of traveler objects
      // Flight Information
      airline,
      flightNumber,
      // Departure Information
      departureCity,
      departureAirportCode,
      departureAirportName,
      departureTerminal,
      departureDate,
      departureTime,
      // Arrival Information
      arrivalCity,
      arrivalAirportCode,
      arrivalAirportName,
      arrivalTerminal,
      arrivalDate,
      arrivalTime,
      // Flight Duration
      flightDuration,
      // Fare Information
      fareType,
      fareCategory,
      checkInBaggage,
      carryOnBaggage
    } = req.body;

    // Validate required fields
    if (!travelersDetails || !Array.isArray(travelersDetails) || travelersDetails.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one traveler is required in travelersDetails array'
      });
    }

    const requiredFlightFields = [
      'airline',
      'flightNumber',
      'departureCity',
      'departureAirportCode',
      'departureAirportName',
      'departureDate',
      'departureTime',
      'arrivalCity',
      'arrivalAirportCode',
      'arrivalAirportName',
      'arrivalDate',
      'arrivalTime'
    ];

    const missingFields = requiredFlightFields.filter(field => !req.body[field]);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Please provide all required flight fields: ${missingFields.join(', ')}`
      });
    }

    // Validate each traveler has required fields
    for (let i = 0; i < travelersDetails.length; i++) {
      const traveler = travelersDetails[i];
      const requiredTravelerFields = ['name', 'gender', 'ageType', 'email', 'phone', 'seatNumber'];
      const missingTravelerFields = requiredTravelerFields.filter(field => !traveler[field]);

      if (missingTravelerFields.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Traveler ${i + 1} is missing required fields: ${missingTravelerFields.join(', ')}`
        });
      }
    }

    // Prepare travelersDetails array with defaults
    const formattedTravelersDetails = travelersDetails.map(traveler => ({
      name: traveler.name,
      gender: traveler.gender,
      ageType: traveler.ageType,
      email: traveler.email,
      phone: traveler.phone,
      seatNumber: traveler.seatNumber,
      pnrNumber: traveler.pnrNumber || '',
      ticketNumber: traveler.ticketNumber || '',
      mealPreference: traveler.mealPreference || '',
      excessBaggage: traveler.excessBaggage || '',
      notes: traveler.notes || ''
    }));

    const passenger = await Passenger.create({
      travelersDetails: formattedTravelersDetails,
      // Flight Information
      airline,
      flightNumber,
      // Departure Information
      departureCity,
      departureAirportCode,
      departureAirportName,
      departureTerminal: departureTerminal || '',
      departureDate: new Date(departureDate),
      departureTime,
      // Arrival Information
      arrivalCity,
      arrivalAirportCode,
      arrivalAirportName,
      arrivalTerminal: arrivalTerminal || '',
      arrivalDate: new Date(arrivalDate),
      arrivalTime,
      // Flight Duration
      flightDuration: flightDuration || '',
      // Fare Information
      fareType: fareType || 'Economy',
      fareCategory: fareCategory || '',
      checkInBaggage: checkInBaggage || '',
      carryOnBaggage: carryOnBaggage || ''
    });

    res.status(201).json({
      success: true,
      data: passenger
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    next(error);
  }
};

// Update passenger
export const updatePassenger = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      travelersDetails, // Array of traveler objects
      airline,
      flightNumber,
      departureCity,
      departureAirportCode,
      departureAirportName,
      departureTerminal,
      departureDate,
      departureTime,
      arrivalCity,
      arrivalAirportCode,
      arrivalAirportName,
      arrivalTerminal,
      arrivalDate,
      arrivalTime,
      flightDuration,
      fareType,
      fareCategory,
      checkInBaggage,
      carryOnBaggage
    } = req.body;

    // Build update object with only provided fields
    const updateData = {};
    
    if (travelersDetails !== undefined) {
      // Validate travelersDetails array
      if (!Array.isArray(travelersDetails) || travelersDetails.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'travelersDetails must be a non-empty array'
        });
      }
      // Format travelers details
      updateData.travelersDetails = travelersDetails.map(traveler => ({
        name: traveler.name,
        gender: traveler.gender,
        ageType: traveler.ageType,
        email: traveler.email,
        phone: traveler.phone,
        seatNumber: traveler.seatNumber,
        pnrNumber: traveler.pnrNumber || '',
        ticketNumber: traveler.ticketNumber || '',
        mealPreference: traveler.mealPreference || '',
        excessBaggage: traveler.excessBaggage || '',
        notes: traveler.notes || ''
      }));
    }
    if (airline !== undefined) updateData.airline = airline;
    if (flightNumber !== undefined) updateData.flightNumber = flightNumber;
    if (departureCity !== undefined) updateData.departureCity = departureCity;
    if (departureAirportCode !== undefined) updateData.departureAirportCode = departureAirportCode;
    if (departureAirportName !== undefined) updateData.departureAirportName = departureAirportName;
    if (departureTerminal !== undefined) updateData.departureTerminal = departureTerminal;
    if (departureDate !== undefined) updateData.departureDate = new Date(departureDate);
    if (departureTime !== undefined) updateData.departureTime = departureTime;
    if (arrivalCity !== undefined) updateData.arrivalCity = arrivalCity;
    if (arrivalAirportCode !== undefined) updateData.arrivalAirportCode = arrivalAirportCode;
    if (arrivalAirportName !== undefined) updateData.arrivalAirportName = arrivalAirportName;
    if (arrivalTerminal !== undefined) updateData.arrivalTerminal = arrivalTerminal;
    if (arrivalDate !== undefined) updateData.arrivalDate = new Date(arrivalDate);
    if (arrivalTime !== undefined) updateData.arrivalTime = arrivalTime;
    if (flightDuration !== undefined) updateData.flightDuration = flightDuration;
    if (fareType !== undefined) updateData.fareType = fareType;
    if (fareCategory !== undefined) updateData.fareCategory = fareCategory;
    if (checkInBaggage !== undefined) updateData.checkInBaggage = checkInBaggage;
    if (carryOnBaggage !== undefined) updateData.carryOnBaggage = carryOnBaggage;

    const passenger = await Passenger.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true, // Return updated document
        runValidators: true // Run schema validators
      }
    );

    if (!passenger) {
      return res.status(404).json({
        success: false,
        message: 'Passenger not found'
      });
    }

    res.json({
      success: true,
      data: passenger
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid passenger ID'
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    next(error);
  }
};

// Delete passenger
export const deletePassenger = async (req, res, next) => {
  try {
    const { id } = req.params;
    const passenger = await Passenger.findByIdAndDelete(id);

    if (!passenger) {
      return res.status(404).json({
        success: false,
        message: 'Passenger not found'
      });
    }

    res.json({
      success: true,
      message: 'Passenger deleted successfully',
      data: passenger
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid passenger ID'
      });
    }
    next(error);
  }
};

// Generate view link token (15 minutes expiry)
export const generateEditLink = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verify passenger exists
    const passenger = await Passenger.findById(id);
    if (!passenger) {
      return res.status(404).json({
        success: false,
        message: 'Passenger not found'
      });
    }

    // Generate JWT token with 15 minutes expiry
    const token = jwt.sign(
      {
        passengerId: id,
        type: 'edit-link'
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '15m' // 15 minutes
      }
    );

    res.json({
      success: true,
      token: token,
      expiresIn: '15 minutes',
      message: 'View link generated successfully'
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid passenger ID'
      });
    }
    next(error);
  }
};

// Validate view link token and return passenger ID
export const validateEditLink = async (req, res, next) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token is required'
      });
    }

    // Verify JWT token
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if token is for edit-link type
      if (decoded.type !== 'edit-link') {
        return res.status(400).json({
          success: false,
          message: 'Invalid token type'
        });
      }

      // Verify passenger still exists
      const passenger = await Passenger.findById(decoded.passengerId);
      if (!passenger) {
        return res.status(404).json({
          success: false,
          message: 'Passenger not found'
        });
      }

      res.json({
        success: true,
        passengerId: decoded.passengerId,
        data: passenger
      });
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Link has expired'
        });
      }
      if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Invalid or tampered token'
        });
      }
      throw jwtError;
    }
  } catch (error) {
    next(error);
  }
};

// Update passenger confirmation status
export const confirmPassenger = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isConfirmed } = req.body;

    const updateData = {
      isConfirmed: isConfirmed !== undefined ? isConfirmed : true,
      confirmedAt: isConfirmed !== undefined && isConfirmed ? new Date() : null
    };

    const passenger = await Passenger.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!passenger) {
      return res.status(404).json({
        success: false,
        message: 'Passenger not found'
      });
    }

    res.json({
      success: true,
      message: `Passenger ${updateData.isConfirmed ? 'confirmed' : 'unconfirmed'} successfully`,
      data: passenger
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid passenger ID'
      });
    }
    next(error);
  }
};
