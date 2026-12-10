
import {
  AlertCircle,
  Clock,
  RefreshCw,
  TicketCheck
} from "lucide-react";

import { useEffect, useState } from "react";
import { apiRequest } from "../services/api.js";

function TicketsPage({ user, token }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTickets() {
      setLoading(true);
      setError("");
      setTickets([]);

      try {
        const data = await apiRequest("/bookings", {
          token,
          signal: controller.signal
        });

        if (!Array.isArray(data)) {
          throw new Error("Invalid booking response.");
        }

        const confirmedTickets = data.filter(
          (booking) =>
            Number(booking.user_id) === Number(user?.user_id) &&
            booking.booking_status?.status_name === "Confirmed" &&
            booking.payment?.payment_status?.status_name === "Paid"
        );

        if (!controller.signal.aborted) {
          setTickets(confirmedTickets);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.message || "Unable to load your tickets."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (token && user?.user_id) {
      loadTickets();
    } else {
      setTickets([]);
      setError("Please sign in to view your tickets.");
      setLoading(false);
    }

    return () => controller.abort();
  }, [token, user?.user_id, refreshKey]);

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP"
    }).format(Number(amount || 0));

  const formatDateTime = (value) => {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleString("en-PH", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  };

  const refreshTickets = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return (
    <section className="stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Confirmed Reservations</p>
          <h2>My tickets</h2>
        </div>

        <TicketCheck size={28} aria-hidden="true" />
      </div>

      <div>
        <button
          className="primary-button"
          type="button"
          onClick={refreshTickets}
          disabled={loading}
        >
          <RefreshCw size={18} aria-hidden="true" />
          {loading ? "Loading tickets..." : "Refresh tickets"}
        </button>
      </div>

      {loading && (
        <p role="status">
          <Clock size={18} aria-hidden="true" />
          {" "}Loading your tickets...
        </p>
      )}

      {error && (
        <p className="error-message" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          {error}
        </p>
      )}

      {!loading && !error && tickets.length === 0 && (
        <article className="ticket">
          <div className="ticket-main">
            <h3>No confirmed tickets yet</h3>

            <p>
              Your tickets will appear here once your
              reservation and payment have been confirmed.
            </p>
          </div>
        </article>
      )}

      {!loading && !error && (
        <div className="ticket-list">
          {tickets.map((ticket) => {
            const route = ticket.trip?.route;
            const payment = ticket.payment;
            const seat = ticket.seat;
            const discount = ticket.fare_discount;

            const ticketNumber =
              `BG-${String(ticket.booking_id).padStart(6, "0")}`;

            return (
              <article
                className="ticket"
                key={ticket.booking_id}
              >
                <div className="ticket-main">
                  <span className="route-id">
                    {ticketNumber}
                  </span>

                  <h3>{user?.full_name || "Passenger"}</h3>

                  <p>
                    {route
                      ? `${route.origin} to ${route.destination}`
                      : "Route information unavailable"}
                  </p>

                  <span className="status-badge boarding">
                    {ticket.booking_status?.status_name}
                  </span>

                  <div style={{ marginTop: "16px" }}>
                    <p>
                      <strong>Booking ID:</strong>{" "}
                      #{ticket.booking_id}
                    </p>

                    <p>
                      <strong>Trip:</strong>{" "}
                      #{ticket.trip_id}
                    </p>

                    <p>
                      <strong>Seat:</strong>{" "}
                      {seat?.seat_number || "—"}
                    </p>

                    <p>
                      <strong>Seat type:</strong>{" "}
                      {seat?.seat_type?.type_name || "—"}
                    </p>

                    <p>
                      <strong>Departure:</strong>{" "}
                      {formatDateTime(ticket.trip?.departure_time)}
                    </p>

                    <p>
                      <strong>Arrival:</strong>{" "}
                      {formatDateTime(ticket.trip?.arrival_time)}
                    </p>

                    <p>
                      <strong>Discount:</strong>{" "}
                      {discount
                        ? `${discount.discount_name} (${discount.discount_percent}%)`
                        : "None"}
                    </p>

                    <p>
                      <strong>Payment method:</strong>{" "}
                      {payment?.payment_method?.method_name || "—"}
                    </p>

                    <p>
                      <strong>Payment status:</strong>{" "}
                      {payment?.payment_status?.status_name || "—"}
                    </p>

                    <p>
                      <strong>Paid on:</strong>{" "}
                      {formatDateTime(payment?.paid_at)}
                    </p>

                    <p>
                      <strong>Total fare:</strong>{" "}
                      {formatMoney(payment?.amount)}
                    </p>
                  </div>
                </div>

                <div
                  className="qr-box"
                  aria-label="Confirmed ticket"
                >
                  <TicketCheck size={52} aria-hidden="true" />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default TicketsPage;
