
import {
  BusFront,
  CalendarCheck,
  MapPinned,
  TicketCheck,
  RefreshCw
} from "lucide-react";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import RouteMap from "../components/RouteMap.jsx";
import StatCard from "../components/StatCard.jsx";
import { fetchRoutes } from "../store/routeSlice.js";
import { apiRequest } from "../services/api.js";

function Dashboard({ user, token }) {
  const dispatch = useDispatch();

  const { items, status, error: routeError } =
    useSelector((state) => state.routes);

  const [bookings, setBookings] = useState([]);
  const [bookingStatus, setBookingStatus] =
    useState("loading");

  const [bookingError, setBookingError] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  useEffect(() => {
    dispatch(fetchRoutes());
  }, [dispatch, refreshKey]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBookings() {
      setBookingStatus("loading");
      setBookingError("");
      setBookings([]);

      try {
        const data = await apiRequest("/bookings", {
          token,
          signal: controller.signal
        });

        if (!Array.isArray(data)) {
          throw new Error(
            "Invalid booking data received."
          );
        }

        if (controller.signal.aborted) return;

        const ownBookings = data.filter(
          (booking) =>
            Number(booking.user_id) ===
            Number(user?.user_id)
        );

        setBookings(ownBookings);
        setBookingStatus("succeeded");
      } catch (error) {
        if (controller.signal.aborted) return;

        setBookingError(
          error.message || "Unable to load bookings."
        );

        setBookingStatus("failed");
      }
    }

    loadBookings();

    return () => controller.abort();
  }, [token, user?.user_id, refreshKey]);

  const totalRoutes = new Set(
    items
      .map((trip) => trip.routeId)
      .filter((id) => id != null)
  ).size;

  const availableSeats = items.reduce(
    (total, trip) =>
      total + Math.max(0, Number(trip.seats) || 0),
    0
  );

  const confirmedTickets = bookings.filter(
    (booking) =>
      booking.booking_status?.status_name ===
        "Confirmed" &&
      booking.payment?.payment_status?.status_name ===
        "Paid"
  );

  const pendingReservations = bookings.filter(
    (booking) =>
      booking.booking_status?.status_name ===
      "Pending"
  );

  const isLoading =
    status === "loading" ||
    bookingStatus === "loading";

  function refreshDashboard() {
    setRefreshKey((previous) => previous + 1);
  }

  return (
    <div className="page-grid">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">
            BIYAHEGO Control Center
          </p>

          <h2>
            Welcome, {user?.full_name || "Passenger"}!
          </h2>

          <p>
            Plan your Butuan City trips, check available
            seats, manage your reservations, and view
            your confirmed tickets.
          </p>
        </div>

        <RouteMap />
      </section>

      <div className="section-heading">
        <div>
          <p className="eyebrow">
            Live system information
          </p>

          <h2>Dashboard overview</h2>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={refreshDashboard}
          disabled={isLoading}
        >
          <RefreshCw size={18} />

          {isLoading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {routeError && (
        <p role="alert">
          Unable to load trips: {routeError}
        </p>
      )}

      {bookingError && (
        <p role="alert">
          Unable to load bookings: {bookingError}
        </p>
      )}

      <div className="stats-grid">
        <StatCard
          label="Total routes"
          value={
            status === "succeeded"
              ? totalRoutes
              : status === "failed"
              ? "N/A"
              : "..."
          }
          detail="Unique routes in trip schedules"
          icon={MapPinned}
        />

        <StatCard
          label="Available seats"
          value={
            status === "succeeded"
              ? availableSeats
              : status === "failed"
              ? "N/A"
              : "..."
          }
          detail="Across returned trip schedules"
          icon={BusFront}
        />

        <StatCard
          label="My tickets"
          value={
            bookingStatus === "succeeded"
              ? confirmedTickets.length
              : bookingStatus === "failed"
              ? "N/A"
              : "..."
          }
          detail="Confirmed and paid bookings"
          icon={TicketCheck}
        />

        <StatCard
          label="Pending reservations"
          value={
            bookingStatus === "succeeded"
              ? pendingReservations.length
              : bookingStatus === "failed"
              ? "N/A"
              : "..."
          }
          detail="Awaiting confirmation"
          icon={CalendarCheck}
        />
      </div>

      <section className="workflow-panel">
        <h2>Core commuter flow</h2>

        <div className="timeline">
          <span>Search route</span>
          <span>Review fare</span>
          <span>Reserve seat</span>
          <span>Show ticket</span>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
