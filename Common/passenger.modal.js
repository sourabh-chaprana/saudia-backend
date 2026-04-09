import mongoose from 'mongoose';

// Traveler details schema (nested schema for each traveler)
const travelerDetailSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Traveler name is required'],
    trim: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: [true, 'Gender is required']
  },
  ageType: {
    type: String,
    enum: ['Adult', 'Child', 'Infant'],
    required: [true, 'Age type is required']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  seatNumber: {
    type: String,
    required: [true, 'Seat number is required'],
    trim: true
  },
  pnrNumber: {
    type: String,
    trim: true,
    uppercase: true
  },
  ticketNumber: {
    type: String,
    trim: true,
    uppercase: true
  },
  mealPreference: {
    type: String,
    trim: true,
    default: ''
  },
  excessBaggage: {
    type: String,
    trim: true,
    default: ''
  },
  notes: {
    type: String,
    trim: true,
    default: ''
  }
}, { _id: false }); // Don't create _id for nested documents

const passengerSchema = new mongoose.Schema(
  {
    // Travelers Details Array - Multiple travelers can be in one booking
    travelersDetails: {
      type: [travelerDetailSchema],
      required: [true, 'At least one traveler is required'],
      validate: {
        validator: function(arr) {
          return arr && arr.length > 0;
        },
        message: 'At least one traveler is required'
      }
    },

    // Flight Information (Shared for all travelers)
    airline: {
      type: String,
      required: [true, 'Airline is required'],
      trim: true
    },
    flightNumber: {
      type: String,
      required: [true, 'Flight number is required'],
      trim: true,
      uppercase: true
    },
    
    // Departure Information
    departureCity: {
      type: String,
      required: [true, 'Departure city is required'],
      trim: true
    },
    departureAirportCode: {
      type: String,
      required: [true, 'Departure airport code is required'],
      trim: true,
      uppercase: true,
      maxlength: 3
    },
    departureAirportName: {
      type: String,
      required: [true, 'Departure airport name is required'],
      trim: true
    },
    departureTerminal: {
      type: String,
      trim: true
    },
    departureDate: {
      type: Date,
      required: [true, 'Departure date is required']
    },
    departureTime: {
      type: String,
      required: [true, 'Departure time is required'],
      trim: true
    },

    // Arrival Information
    arrivalCity: {
      type: String,
      required: [true, 'Arrival city is required'],
      trim: true
    },
    arrivalAirportCode: {
      type: String,
      required: [true, 'Arrival airport code is required'],
      trim: true,
      uppercase: true,
      maxlength: 3
    },
    arrivalAirportName: {
      type: String,
      required: [true, 'Arrival airport name is required'],
      trim: true
    },
    arrivalTerminal: {
      type: String,
      trim: true
    },
    arrivalDate: {
      type: Date,
      required: [true, 'Arrival date is required']
    },
    arrivalTime: {
      type: String,
      required: [true, 'Arrival time is required'],
      trim: true
    },

    // Flight Duration
    flightDuration: {
      type: String,
      trim: true
    },

    // Fare Information
    fareType: {
      type: String,
      trim: true,
      default: 'Economy'
    },
    fareCategory: {
      type: String,
      trim: true,
      default: ''
    },
    checkInBaggage: {
      type: String,
      trim: true,
      default: ''
    },
    carryOnBaggage: {
      type: String,
      trim: true,
      default: ''
    },

    // Confirmation Status
    isConfirmed: {
      type: Boolean,
      default: false
    },
    confirmedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true // This automatically adds createdAt and updatedAt fields
  }
);

// Index for faster queries
passengerSchema.index({ flightNumber: 1 });
passengerSchema.index({ departureDate: 1 });
passengerSchema.index({ 'travelersDetails.email': 1 });
passengerSchema.index({ 'travelersDetails.seatNumber': 1 });
passengerSchema.index({ 'travelersDetails.pnrNumber': 1 });

const Passenger = mongoose.model('Passenger', passengerSchema);

export default Passenger;
