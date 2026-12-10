
import { AlertCircle, RefreshCw } from "lucide-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import RouteCard from "../components/RouteCard.jsx";
import { fetchRoutes } from "../store/routeSlice.js";

function RoutesPage() {
  const dispatch = useDispatch();

  const { items, status, error } = useSelector(
    (state) => state.routes
  );

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchRoutes());
    }
  }, [dispatch, status]);

  const loading = status === "loading";

  return (
    <section className="stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            Live Trip Schedules
          </p>

          <h2>Available routes</h2>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={() => dispatch(fetchRoutes())}
          disabled={loading}
        >
          <RefreshCw size={17} aria-hidden="true" />

          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {loading && (
        <p className="notice" role="status">
          Loading route schedules...
        </p>
      )}

      {status === "failed" && (
        <p className="error-message" role="alert">
          <AlertCircle size={18} aria-hidden="true" />

          {error || "Unable to load route schedules."}
        </p>
      )}

      {status === "succeeded" && items.length === 0 && (
        <p className="notice">
          No trips are currently available.
          Please check again later.
        </p>
      )}

      {status === "succeeded" && items.length > 0 && (
        <p className="notice">
          {items.length}{" "}
          {items.length === 1 ? "trip" : "trips"} found.
          All schedules are in Philippine time.
        </p>
      )}

      {status === "succeeded" && (
        <div className="routes-grid">
          {items.map((route) => (
            <RouteCard
              key={route.id}
              route={route}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default RoutesPage;
