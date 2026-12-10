
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  MapPin,
  PhilippinePeso,
  UsersRound
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { selectRoute } from "../store/routeSlice.js";

function formatDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function formatFare(value) {
  if (
    value === null ||
    value === undefined ||
    value === "N/A" ||
    !Number.isFinite(Number(value))
  ) {
    return "N/A";
  }

  return Number(value).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function RouteCard({ route }) {
 const dispatch = useDispatch();
 const navigate = useNavigate();

  const selectedRouteId = useSelector(
    (state) => state.routes.selectedRouteId
  );

  const active = selectedRouteId === route.id;

  const soldOut = route.seats === 0;

  const statusClass = route.status
    .toLowerCase()
    .replace(/\s+/g, "-");

  const departureDate = formatDate(
    route.departureTime
  );

  const arrivalDate = formatDate(
    route.arrivalTime
  );

  return (
    <article
      className={`route-card ${active ? "is-selected" : ""}`}
    >
      <div className="route-card-top">
        <span className="route-id">
          Trip #{route.tripId}
        </span>

        <span className={`status-badge ${statusClass}`}>
          {route.status}
        </span>
      </div>

      <h3>
        {route.origin} to {route.destination}
      </h3>

      <p className="operator">
        {route.operator} - {route.vehicle}

        {route.plateNumber && (
          <>
            <br />
            Plate: {route.plateNumber}
          </>
        )}
      </p>

      <dl className="route-facts">
        <div>
          <CalendarDays size={16} aria-hidden="true" />

          <dt>Date</dt>

          <dd>
            {departureDate}

            {arrivalDate !== departureDate && (
              <> - {arrivalDate}</>
            )}
          </dd>
        </div>

        <div>
          <Clock size={16} aria-hidden="true" />

          <dt>Time</dt>

          <dd>
            {route.departure} - {route.arrival}
          </dd>
        </div>

        <div>
          <PhilippinePeso size={16} aria-hidden="true" />

          <dt>Normal</dt>

          <dd>{formatFare(route.fare)}</dd>
        </div>

        {route.vipFare !== null &&
          route.vipFare !== undefined && (
            <div>
              <PhilippinePeso
                size={16}
                aria-hidden="true"
              />

              <dt>VIP</dt>

              <dd>{formatFare(route.vipFare)}</dd>
            </div>
          )}

        <div>
          <UsersRound size={16} aria-hidden="true" />

          <dt>Seats</dt>

          <dd>
            {route.seats} / {route.totalSeats}
          </dd>
        </div>
      </dl>

      <button
        type="button"
        className="secondary-button"
        disabled={soldOut}
        aria-pressed={active}
        onClick={() => {
  dispatch(selectRoute(route.id));
  navigate("/book");
}}
      >
        <MapPin size={17} aria-hidden="true" />

        {soldOut
          ? "Sold out"
          : active
            ? "Route selected"
            : "Select route"}
      </button>
    </article>
  );
}

export default RouteCard;
