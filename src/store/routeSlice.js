
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../services/api.js";

function formatTime(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).format(date);
}

function mapTrip(trip) {
  const fares = Array.isArray(trip.fares)
    ? trip.fares
    : [];

  const normalFare = fares.find(
    (fare) =>
      fare.seat_type?.toLowerCase() === "normal"
  );

  const vipFare = fares.find(
    (fare) =>
      fare.seat_type?.toLowerCase() === "vip"
  );

  return {
    id: trip.trip_id,
    tripId: trip.trip_id,
    routeId: trip.route?.route_id,

    origin: trip.route?.origin || "Unknown origin",
    destination:
      trip.route?.destination || "Unknown destination",

    operator: trip.operator || "Unknown operator",
    vehicle: trip.vehicle_type || "Unknown vehicle",
    plateNumber: trip.plate_number,

    status: trip.trip_status || "Unknown",

    departure: formatTime(trip.departure_time),
    arrival: formatTime(trip.arrival_time),

    departureTime: trip.departure_time,
    arrivalTime: trip.arrival_time,

    fare: normalFare
      ? Number(normalFare.base_fare)
      : "N/A",

    vipFare: vipFare
      ? Number(vipFare.base_fare)
      : null,

    fares,

    seats: trip.available_seats,
    totalSeats: trip.total_seats
  };
}

export const fetchRoutes = createAsyncThunk(
  "routes/fetchRoutes",
  async () => {
    const data = await apiRequest("/trips");

    if (!Array.isArray(data)) {
      throw new Error("Invalid trip data received.");
    }

    return data.map(mapTrip);
  }
);

const routeSlice = createSlice({
  name: "routes",

  initialState: {
    items: [],
    status: "idle",
    error: null,
    selectedRouteId: null
  },

  reducers: {
    selectRoute(state, action) {
      state.selectedRouteId = action.payload;
    }
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchRoutes.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(fetchRoutes.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;

        const selectedExists = state.items.some(
          (route) => route.id === state.selectedRouteId
        );

        if (!selectedExists) {
          state.selectedRouteId =
            state.items[0]?.id ?? null;
        }
      })

      .addCase(fetchRoutes.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.error.message ||
          "Unable to load route schedules.";
      });
  }
});

export const { selectRoute } = routeSlice.actions;

export default routeSlice.reducer;
